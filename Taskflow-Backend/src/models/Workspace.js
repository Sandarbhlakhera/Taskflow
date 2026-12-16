import {pool} from '../config/db.js';
import {buildUpdate} from '../utils/buildUpdate.js';
const cols='id,name,created_by AS "createdBy",created_at AS "createdAt"';

export const create=async({name,createdBy},db=pool)=>{
    return (await db.query(`INSERT INTO workspaces(name,created_by) VALUES($1,$2) RETURNING ${cols}`,[name,createdBy])).rows[0];
};

export const findById=async(id,db=pool)=>{
    return (await db.query(`SELECT ${cols} FROM workspaces WHERE id=$1`,[id])).rows[0];
};

export const listForUser=async(userId,db=pool)=>{
    return (await db.query(`SELECT w.id, w.name, wm.role FROM workspace_members wm JOIN workspaces w ON w.id = wm.workspace_id WHERE wm.user_id = $1 AND wm.status = 'ACTIVE' ORDER BY w.id`,[userId])).rows;
};

export const update=async(id,data,db=pool)=>{
    const {sets,vals}=buildUpdate({name:'name'},data);
    if(sets) await db.query(`UPDATE workspaces SET ${sets} WHERE id=$1`,[id,...vals]);
    return findById(id,db);
};