import {pool} from '../config/db.js';
import {buildUpdate} from '../utils/buildUpdate.js';
const COLS=`t.id,t.project_id AS "projectId",t.title,t.description,t.assignee_id AS "assigneeId",COALESCE(u.name,'Unassigned') AS assignee,t.priority,t.status,to_char(t.due_date,'YYYY-MM-DD') AS "dueDate",t.position,t.is_archived AS "isArchived",t.created_by AS "createdBy",t.created_at AS "createdAt",t.updated_at AS "updatedAt"`;
const FROM='FROM tasks t LEFT JOIN users u ON u.id=t.assignee_id';

export const findById=async(id,db=pool)=>{
    return (await db.query(`SELECT ${COLS} ${FROM} WHERE t.id=$1`,[id])).rows[0];
};

export const create=async({projectId,title,description,url,assigneeId,priority,status='TODO',dueDate,createdBy},db=pool)=>{
    const {id}=(await db.query(`INSERT INTO tasks(project_id,title,description,url,assignee_id,priority,status,due_date,created_by,position) VALUES($1,$2,$3,$4,$5,COALESCE($6::task_priority,'MEDIUM'),$7,$8,$9,COALESCE((SELECT MAX(position)+1 FROM tasks WHERE project_id=$1 AND status=$7::task_status),0)) RETURNING id`,[projectId,title,description,url,assigneeId,priority,status,dueDate,createdBy])).rows[0];
    return findById(id,db);
};

export const list=async({projectId,q,status,priority,assigneeId,dueFrom,dueTo,overdue,limit=100,offset=0},db=pool)=>{
    const w=['t.project_id=$1','NOT t.is_archived'];
    const p=[projectId];
    const add=(sql,v)=>{p.push(v);w.push(sql.replace('?',`$${p.length}`));};
    if(q) add('t.title ILIKE ?',`%${q}%`);
    if(status) add('t.status=?',status);
    if(priority) add('t.priority=?',priority);
    if(assigneeId) add('t.assignee_id=?',assigneeId);
    if(dueFrom) add('t.due_date>=?',dueFrom);
    if(dueTo) add('t.due_date<=?',dueTo);
    if(overdue) w.push("t.due_date<CURRENT_DATE AND t.status<>'COMPLETED'");
    p.push(limit,offset);
    return (await db.query(`SELECT ${COLS} ${FROM} WHERE ${w.join(' AND ')} ORDER BY t.status,t.position,t.id LIMIT $${p.length-1} OFFSET $${p.length}`,p)).rows;
};

export const update=async(id,data,db=pool)=>{
    const {sets,vals}=buildUpdate({title:'title',description:'description',assigneeId:'assignee_id',priority:'priority',dueDate:'due_date',},data);
    if(sets) await db.query(`UPDATE tasks SET ${sets},updated_at=now() WHERE id=$1`,[id,...vals]);
    return findById(id,db);
};

export const updateStatus=async(id,status,position,db=pool)=>{
    (await db.query(`UPDATE tasks SET status = $2::task_status,position = COALESCE($3::numeric,(SELECT COALESCE(MAX(position) + 1, 0) FROM tasks WHERE project_id = (SELECT project_id FROM tasks WHERE id = $1) AND status = $2::task_status)),updated_at = now() WHERE id = $1`,[id,status,position??null]));
    return findById(id,db);
};

export const archive=async(id,isArchived=true,db=pool)=>{
    await db.query('UPDATE tasks SET is_archived=$2,updated_at=now() WHERE id=$1',[id,isArchived]);
    return findById(id,db);
}

export const getProjectTaskCounts = async (projectId, db = pool) => {
    const result = await db.query(
        `SELECT
            COUNT(*)::int AS total,
            COUNT(*) FILTER (
                WHERE status <> 'COMPLETED'
            )::int AS incomplete
         FROM tasks
         WHERE project_id = $1
           AND NOT is_archived`,
        [projectId]
    );

    return result.rows[0];
};