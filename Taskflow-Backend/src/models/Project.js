import { pool } from "../config/db.js";
import { buildUpdate } from "../utils/buildUpdate.js";

const SELECT=`SELECT p.id,p.workspace_id AS "workspaceId",p.name,p.description,to_char(p.start_date,'YYYY-MM-DD') AS "startDate",to_char(p.deadline,'YYYY-MM-DD') AS deadline,p.priority,p.status,pmm.user_id AS "managerId",p.is_archived AS "isArchived",COALESCE (ROUND(100.0*COUNT(t.id) FILTER (WHERE t.status='COMPLETED')/NULLIF(COUNT(t.id),0)),0)::int AS percent 
FROM projects p LEFT JOIN project_members pmm ON pmm.project_id=p.id AND pmm.role='MANAGER' LEFT JOIN users m ON m.id=pmm.user_id LEFT JOIN tasks t ON t.project_id=p.id AND NOT t.is_archived`;
const GROUP='GROUP BY p.id,m.name,pmm.user_id';

export const findById=async(id,db=pool)=>{
    return (await db.query(`${SELECT} WHERE p.id=$1 ${GROUP}`,[id])).rows[0];
};

export const create=async({workspaceId,name,description,startDate,deadline,priority},db=pool)=>{
    const {id}=(await db.query(`INSERT INTO projects(workspace_id,name,description,start_date,deadline,priority) VALUES($1,$2,$3,$4,$5,COALESCE($6::project_priority,'MEDIUM')) RETURNING id`,[workspaceId,name,description,startDate,deadline,priority])).rows[0];
    return findById(id,db);
};

export const list=async({workspaceId,q,status,managerId,memberId,from,to,includeArchived=false,limit=20,offset=0},db=pool)=>{
    const w=['p.workspace_id=$1'];
    const p=[workspaceId];
    const add=(sql,v)=>{p.push(v); w.push(sql.replace('?',`$${p.length}`));};
    if(!includeArchived) w.push('NOT p.is_archived');
    if(q) add('p.name ILIKE ?',`%${q}%`);
    if(status) add('p.status=?',status);
    if(managerId) add('pmm.user_id=?',managerId);
    if(memberId) add('EXISTS (SELECT 1 FROM project_members x WHERE x.project_id=p.id AND x.user_id=?)',memberId);
    if(from) add('p.deadline>=?',from);
    if(to) add('p.deadline<=?',to);
    p.push(limit,offset);
    return (await db.query(`${SELECT} WHERE ${w.join(' AND ')} ${GROUP} ORDER BY p.created_at DESC LIMIT $${p.length-1} OFFSET $${p.length}`,p)).rows;
};

export const update=async(id,data,db=pool)=>{
    const {sets,vals}=buildUpdate({
        name:'name',description:'description',startDate:'start_date',deadline:'deadline',priority:'priority',status:'status',
    },data);
    if(sets) await db.query(`UPDATE projects SET ${sets} WHERE id=$1`,[id,...vals]);
    return findById(id,db);
};

export const archive=async(id, isArchived=true,db=pool)=>{
    await db.query('UPDATE projects SET is_archived=$2 WHERE id=$1',[id,isArchived]);
    return findById(id,db);
};

export const getArchivedProjects = async (workspaceId, db = pool) => {
    return list({workspaceId, includeArchived: true, limit: 20, offset: 0}, db).then(projects => projects.filter(p => p.isArchived));
};

export const updateStatus = async (projectId, status, db = pool) => {
    await db.query(
        `UPDATE projects
         SET status = $2
         WHERE id = $1`,
        [projectId, status]
    );

    return findById(projectId, db);
};