import { pool } from "../config/db.js";

const SELECT = `SELECT b.id, b.project_id AS "projectId", p.name AS "projectName", b.title, b.description, b.steps, b.severity, b.status, b.url, b.reported_by AS "reportedBy", r.name AS reporter, b.assignee_id AS "assigneeId", a.name AS assignee, b.resolved_at AS "resolvedAt", b.created_at AS "createdAt", b.updated_at AS "updatedAt" FROM bugs b JOIN projects p ON p.id = b.project_id JOIN users r ON r.id = b.reported_by LEFT JOIN users a ON a.id = b.assignee_id`;

export const findById = async (id, db = pool) =>{
  return (await db.query(`${SELECT} WHERE b.id = $1`, [id])).rows[0];
};

export const create = async ({ projectId, reportedBy, title, description, steps, severity, url }, db = pool) => {
  const { id } = (await db.query(`INSERT INTO bugs(project_id, reported_by, title, description, steps, severity, url) VALUES($1, $2, $3, $4, $5, COALESCE($6::bug_severity, 'MEDIUM'), $7) RETURNING id`,[projectId, reportedBy, title, description, steps, severity, url])).rows[0];
  return findById(id, db);
};

export const list = async ({ workspaceId, userId, isAdmin, projectId, status, severity, mine, q, limit = 50, offset = 0 }, db = pool) => {
  const w = ['p.workspace_id = $1'];
  const p = [workspaceId];
  const add = (sql, v) => { p.push(v); w.push(sql.replace('?', `$${p.length}`)); };
  if (!isAdmin) add('EXISTS (SELECT 1 FROM project_members pm WHERE pm.project_id = p.id AND pm.user_id = ?)', userId);
  if (projectId) add('p.id = ?', projectId);
  if (status) add('b.status = ?', status);
  if (severity) add('b.severity = ?', severity);
  if (q) add('b.title ILIKE ?', `%${q}%`);
  if (mine) { p.push(userId); w.push(`(b.reported_by = $${p.length} OR b.assignee_id = $${p.length})`); }   // reported or assigned to me
  p.push(limit, offset);
  return (await db.query(`${SELECT} WHERE ${w.join(' AND ')} ORDER BY b.created_at DESC, b.id DESC LIMIT $${p.length - 1} OFFSET $${p.length}`, p)).rows;
};

export const update = async (id, { status, severity, assigneeId }, db = pool) => {
  await db.query(`UPDATE bugs SET status = COALESCE($2::bug_status, status), severity = COALESCE($3::bug_severity, severity), assignee_id = CASE WHEN $4::boolean THEN $5::int ELSE assignee_id END, resolved_at = CASE WHEN COALESCE($2::bug_status, status) IN ('RESOLVED', 'CLOSED') THEN COALESCE(resolved_at, now()) ELSE NULL END, updated_at = now() WHERE id = $1`,[id, status ?? null, severity ?? null, assigneeId !== undefined, assigneeId ?? null]);
  return findById(id, db);
};