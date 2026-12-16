import { pool } from "../config/db.js";

const SELECT=`SELECT c.id,c.task_id AS "taskId",c.user_id AS "userId",u.name AS author,c.body,c.created_at AS "createdAt",c.updated_at AS "updatedAt" FROM comments c JOIN users u ON u.id=c.user_id`;
export const findById=async(id,db=pool)=>{
    return (await db.query(`${SELECT} WHERE c.id=$1`,[id])).rows[0];
};

export const create=async({taskId,userId,body},db=pool)=>{
    const {id}=(await db.query(`INSERT INTO comments(task_id,user_id,body) VALUES($1,$2,$3) RETURNING id`,[taskId,userId,body])).rows[0];
    return findById(id,db);
};

export const listByTask=async(taskId,{limit=50,offset=0}={},db=pool)=>{
    return (await db.query(`${SELECT} WHERE c.task_id=$1 ORDER BY c.created_at LIMIT $2 OFFSET $3`,[taskId,limit,offset])).rows;
};

export const update=async(id,body,db=pool)=>{
    await db.query(`UPDATE comments SET body=$2,updated_at=now() WHERE id=$1`,[id,body]);
    return findById(id,db);
};

export const remove=async(id,db=pool)=>{return (await db.query(`DELETE FROM comments WHERE id=$1`,[id])).rowCount>0;};