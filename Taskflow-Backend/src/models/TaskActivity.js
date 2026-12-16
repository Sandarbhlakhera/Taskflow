import { pool } from "../config/db.js";

export const log=async({taskId,actorId,action,oldValue=null,newValue=null},db=pool)=>{
    return (await db.query(`INSERT INTO activity_logs(task_id,actor_id,action,old_value,new_value) VALUES($1,$2,$3,$4,$5) RETURNING id`,[taskId,actorId,action,oldValue,newValue])).rows[0];
};

export const listByTask=async(taskId,{limit=50,offset=0}={},db=pool)=>{
    return (await db.query(`SELECT a.id,a.action,a.old_value AS "oldValue",a.new_value AS "newValue",u.name AS actor,a.created_at AS "createdAt" FROM activity_logs a JOIN users u ON u.id=a.actor_id WHERE a.task_id=$1 ORDER BY a.created_at DESC LIMIT $2 OFFSET $3`,[taskId,limit,offset])).rows;
};

export const listForWorkspace = async ({ workspaceId, userId, isAdmin, projectId = null, taskId = null, limit = 20, offset = 0 }, db = pool) =>{
    return (await db.query(
    `SELECT a.id, a.action, a.old_value AS "oldValue", a.new_value AS "newValue", a.created_at AS "createdAt",
            u.name AS actor, t.id AS "taskId", t.title AS "taskTitle", p.id AS "projectId", p.name AS "projectName"
     FROM activity_logs a
     JOIN users u ON u.id = a.actor_id
     JOIN tasks t ON t.id = a.task_id
     JOIN projects p ON p.id = t.project_id
     WHERE p.workspace_id = $1
       AND ($2::boolean OR EXISTS (SELECT 1 FROM project_members pm WHERE pm.project_id = p.id AND pm.user_id = $3))
       AND ($4::int IS NULL OR p.id = $4)
       AND ($5::int IS NULL OR t.id = $5)
     ORDER BY a.created_at DESC, a.id DESC
     LIMIT $6 OFFSET $7`,
    [workspaceId, isAdmin, userId, projectId, taskId, limit, offset])).rows;
};

export const countForWorkspace = async ({ workspaceId, userId, isAdmin, projectId = null, taskId = null }, db = pool) =>{
  return (await db.query(
    `SELECT COUNT(*)::int AS n
     FROM activity_logs a
     JOIN tasks t ON t.id = a.task_id
     JOIN projects p ON p.id = t.project_id
     WHERE p.workspace_id = $1
       AND ($2::boolean OR EXISTS (SELECT 1 FROM project_members pm WHERE pm.project_id = p.id AND pm.user_id = $3))
       AND ($4::int IS NULL OR p.id = $4)
       AND ($5::int IS NULL OR t.id = $5)`,
    [workspaceId, isAdmin, userId, projectId, taskId])).rows[0].n;
};