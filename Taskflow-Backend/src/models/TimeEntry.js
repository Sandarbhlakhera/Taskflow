import {pool} from '../config/db.js';

const ELAPSED = `GREATEST(0, FLOOR(EXTRACT(EPOCH FROM (COALESCE(e.ended_at, e.paused_at, now()) - e.started_at - e.paused_total))))::int`;
const SELECT = `
  SELECT e.id, e.task_id AS "taskId", e.user_id AS "userId", u.name AS "user", e.note,
         e.started_at AS "startedAt", e.paused_at AS "pausedAt", e.ended_at AS "endedAt",
         CASE WHEN e.ended_at IS NOT NULL THEN 'STOPPED' WHEN e.paused_at IS NOT NULL THEN 'PAUSED' ELSE 'RUNNING' END AS status,
         ${ELAPSED} AS seconds,
         t.title AS "taskTitle", t.project_id AS "projectId", p.name AS "projectName",
         t.status AS "taskStatus", ta.name AS assignee
  FROM time_entries e
  JOIN users u ON u.id = e.user_id
  JOIN tasks t ON t.id = e.task_id
  JOIN projects p ON p.id = t.project_id
  LEFT JOIN users ta ON ta.id = t.assignee_id`;

export const findById = async (id, db = pool) =>{
    return (await db.query(`${SELECT} WHERE e.id = $1`, [id])).rows[0];
};

export const listActiveByUser = async (userId, projectId = null, db = pool) =>{
    return (await db.query(`${SELECT} WHERE e.user_id = $1 AND e.ended_at IS NULL AND ($2::int IS NULL OR t.project_id = $2) ORDER BY e.started_at`, [userId, projectId])).rows;
};

export const countActiveByUser = async (userId, db = pool) =>{
    return (await db.query('SELECT COUNT(*)::int AS n FROM time_entries WHERE user_id = $1 AND ended_at IS NULL', [userId])).rows[0].n;
};

export const findActive = async (userId, taskId, db = pool) =>{
    return (await db.query('SELECT id FROM time_entries WHERE user_id = $1 AND task_id = $2 AND ended_at IS NULL', [userId, taskId])).rows[0];
};

export const hasUserTrackedTask = async (userId, taskId, db = pool) => {
  const result = await db.query('SELECT EXISTS (SELECT 1 FROM time_entries WHERE user_id = $1 AND task_id = $2) AS exists',[userId, taskId]);

  return result.rows[0].exists;
};

export const start = async ({ taskId, userId }, db = pool) => {
  const { id } = (await db.query('INSERT INTO time_entries(task_id, user_id) VALUES($1, $2) RETURNING id', [taskId, userId])).rows[0];
  return findById(id, db);
};

export const pause = async (id, db = pool) => {
  await db.query('UPDATE time_entries SET paused_at = now() WHERE id = $1 AND ended_at IS NULL AND paused_at IS NULL', [id]);
  return findById(id, db);
};

export const resume = async (id, db = pool) => {
  await db.query(`UPDATE time_entries SET paused_total = paused_total + (now() - paused_at), paused_at = NULL WHERE id = $1 AND ended_at IS NULL AND paused_at IS NOT NULL`, [id]);
  return findById(id, db);
};

export const stop = async (id, db = pool) => {
  await db.query('UPDATE time_entries SET ended_at = COALESCE(paused_at, now()), paused_at = NULL WHERE id = $1 AND ended_at IS NULL', [id]);
  return findById(id, db);
};

export const listByTask = async (taskId, { limit = 50, offset = 0 } = {}, db = pool) =>{
    return (await db.query(`${SELECT} WHERE e.task_id = $1 ORDER BY e.started_at DESC LIMIT $2 OFFSET $3`, [taskId, limit, offset])).rows;
};

export const totalsByTask = async (taskId, db = pool) =>{
    return (await db.query(`SELECT COALESCE(SUM(${ELAPSED}), 0)::int AS "totalSeconds", COUNT(*) FILTER (WHERE e.ended_at IS NULL)::int AS "activeCount" FROM time_entries e WHERE e.task_id = $1`, [taskId])).rows[0];
};

export const updateNote = async (id, note, db = pool) => {
  await db.query('UPDATE time_entries SET note = $2 WHERE id = $1', [id, note]);
  return findById(id, db);
};

export const remove = async (id, db = pool) =>{
    return (await db.query('DELETE FROM time_entries WHERE id = $1', [id])).rowCount > 0;
};

export const listForUser = async ({ userId, workspaceId, from, to }, db = pool) =>{
    return (await db.query(`${SELECT} WHERE e.user_id = $1 AND p.workspace_id = $2 AND e.started_at >= $3::timestamptz AND e.started_at < $4::timestamptz ORDER BY e.started_at DESC`, [userId, workspaceId, from, to])).rows;
};

export const listForTeam = async ({ userId, workspaceId, isAdmin, from, to }, db = pool) =>{
  return (await db.query(`${SELECT} WHERE p.workspace_id = $1 AND e.started_at >= $2::timestamptz AND e.started_at < $3::timestamptz AND (e.user_id = $4 OR $5::boolean OR EXISTS (SELECT 1 FROM project_members pm WHERE pm.project_id = p.id AND pm.user_id = $4 AND pm.role = 'MANAGER')) ORDER BY e.started_at DESC`, [workspaceId, from, to, userId, isAdmin])).rows;
};

export const managesAnyProject = async (userId, workspaceId, db = pool) =>{
  return (await db.query(`SELECT EXISTS (SELECT 1 FROM project_members pm JOIN projects p ON p.id = pm.project_id  WHERE pm.user_id = $1 AND pm.role = 'MANAGER' AND p.workspace_id = $2) AS yes`,[userId, workspaceId])).rows[0].yes;
}
