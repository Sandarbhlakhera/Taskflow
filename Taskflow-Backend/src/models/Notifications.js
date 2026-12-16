import { pool } from "../config/db.js";
const COLS='id,type,message,task_id AS "taskId",is_read AS read,created_at AS "createdAt"';

export const create=async({userId,type,message,taskId=null},db=pool)=>{
    return (await db.query(`INSERT INTO notifications(user_id,type,message,task_id) VALUES($1,$2,$3,$4) RETURNING ${COLS}`,[userId,type,message,taskId])).rows[0];
};

export const listForUser=async(userId,{limit=20,offset=0}={},db=pool)=>{
    return (await db.query(`SELECT ${COLS} FROM notifications WHERE user_id=$1 ORDER BY created_at DESC LIMIT $2 OFFSET $3`,[userId,limit,offset])).rows;
};

export const countUnread=async(userId,db=pool)=>{
    return (await db.query('SELECT COUNT(*)::int AS n FROM notifications WHERE user_id=$1 AND NOT is_read',[userId])).rows[0];
};

export const markRead=async(id,userId,db=pool)=>{
    return (await (db.query('UPDATE notifications SET is_read=true WHERE id=$1 AND user_id=$2',[id,userId]))).rowCount>0;
};

export const markAllRead=async(userId,db=pool)=>{
    return (await db.query('UPDATE notifications SET is_read=true WHERE user_id=$1 AND NOT is_read=false',[userId])).rowCount;
};