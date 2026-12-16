import {pool} from '../config/db.js'
export const add=async({workspaceId,userId,role='MEMBER'},db=pool)=>{
    return (await db.query(`INSERT INTO workspace_members(workspace_id,user_id,role) VALUES($1,$2,$3) ON CONFLICT (workspace_id,user_id) DO UPDATE SET role=EXCLUDED.role,status='ACTIVE' RETURNING workspace_id AS "workspaceId",user_id AS "userId",role,status`,[workspaceId,userId,role])).rows[0];
};

export const find=async(workspaceId,userId,db=pool)=>{
    return (await db.query('SELECT role,status FROM workspace_members WHERE workspace_id=$1 AND user_id=$2',[workspaceId,userId])).rows[0];
};

export const listByWorkspace=async(workspaceId,db=pool)=>{
    return (await db.query(`SELECT u.id AS "userId",u.name,u.email,u.avatar_url AS "avatarUrl",u.is_active AS "isActive",wm.role,wm.status FROM workspace_members wm JOIN users u ON u.id=wm.user_id WHERE wm.workspace_id=$1 ORDER BY u.name`,[workspaceId])).rows;
};

export const updateRole=async(workspaceId,userId,role,db=pool)=>{
    return (await db.query(`UPDATE workspace_members SET role=$3 WHERE workspace_id=$1 AND user_id=$2 RETURNING user_id AS "userId",role,status`,[workspaceId,userId,role])).rows[0];
};

export const setStatus=async(workspaceId,userId,status,db=pool)=>{
    return (await db.query(`UPDATE workspace_members SET status=$3 WHERE workspace_id=$1 AND user_id=$2 RETURNING user_id AS "userId",role,status`[workspaceId,userId,status])).rows[0];
};

