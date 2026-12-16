import { pool } from "../config/db.js";

export const add=async(projectId,userId,role="MEMBER",db=pool)=>{
    return (await db.query(`INSERT INTO project_members(project_id,user_id,role) VALUES($1,$2,$3) ON CONFLICT (project_id,user_id) DO UPDATE SET role=EXCLUDED.role RETURNING project_id AS "projectId",user_id AS "userId",role`,[projectId,userId,role])).rows[0];
};

export const setManager=async(projectId,userId,db=pool)=>{
    await db.query("UPDATE project_members SET role='MEMBER' WHERE project_id=$1 AND role='MANAGER'",[projectId]);
    return add(projectId,userId,'MANAGER',db);
};

export const remove=async(projectId,userId,db=pool)=>{
    return (await db.query('DELETE  FROM project_members WHERE project_id=$1 AND user_id=$2',[projectId,userId])).rowCount>0;
};

export const listByProject=async(projectId,db=pool)=>{
    return (await db.query(`SELECT u.id AS "userId",u.name,u.email,u.avatar_url AS "avatarUrl",pm.role FROM project_members pm JOIN users u ON u.id=pm.user_id WHERE pm.project_id=$1 ORDER BY pm.role,u.name`,[projectId])).rows;
};

export const getRole=async(projectId,userId,db=pool)=>{
    return (await db.query('SELECT role FROM project_members WHERE project_id=$1 AND user_id=$2',[projectId,userId])).rows[0]?.role;
};

export const isMember=async(projectId,userId,db=pool)=>{
    return (await getRole(projectId,userId,db))!==undefined;
};