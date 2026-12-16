import { pool } from '../config/db.js';

async function visibleProjectIds(workspaceId, workspaceRole, userId) {
  let sql = 'SELECT id FROM projects WHERE workspace_id = $1 AND NOT is_archived';
  const params = [workspaceId];
  if (workspaceRole !== 'ADMIN') {
    sql += ' AND EXISTS (SELECT 1 FROM project_members pm WHERE pm.project_id = projects.id AND pm.user_id = $2)';
    params.push(userId);
  }
  return (await pool.query(sql, params)).rows.map((r) => r.id);
}

async function buildDashboard(projectIds, userId) {
  const [projects, tasks, mine, progress, workload] = await Promise.all([
    pool.query(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE status = 'ACTIVE')::int AS active, COUNT(*) FILTER (WHERE status = 'COMPLETED')::int AS completed FROM projects WHERE id = ANY($1::int[])`, [projectIds]),

    pool.query(`SELECT COUNT(*)::int AS total, COUNT(*) FILTER (WHERE status = 'TODO')::int AS pending, COUNT(*) FILTER (WHERE status = 'IN_PROGRESS')::int AS "inProgress", COUNT(*) FILTER (WHERE status = 'IN_REVIEW')::int AS "inReview", COUNT(*) FILTER (WHERE status = 'COMPLETED')::int AS completed, COUNT(*) FILTER (WHERE due_date < CURRENT_DATE AND status <> 'COMPLETED')::int AS overdue FROM tasks WHERE project_id = ANY($1::int[]) AND NOT is_archived`, [projectIds]),

    pool.query(`SELECT COUNT(*)::int AS n FROM tasks WHERE project_id = ANY($1::int[]) AND NOT is_archived AND assignee_id = $2 AND status <> 'COMPLETED'`,
    [projectIds, userId]),

    pool.query(`SELECT p.id, p.name, COALESCE(ROUND(100.0 * COUNT(t.id) FILTER (WHERE t.status = 'COMPLETED') / NULLIF(COUNT(t.id), 0)), 0)::int AS percent FROM projects p LEFT JOIN tasks t ON t.project_id = p.id AND NOT t.is_archived WHERE p.id = ANY($1::int[]) GROUP BY p.id, p.name ORDER BY p.created_at DESC LIMIT 10`, [projectIds]),

    pool.query(`SELECT u.id, u.name,COUNT(*)::int AS open,COUNT(*) FILTER (WHERE t.due_date < CURRENT_DATE)::int AS overdue FROM tasks t JOIN users u ON u.id = t.assignee_id WHERE t.project_id = ANY($1::int[]) AND NOT t.is_archived AND t.status <> 'COMPLETED' GROUP BY u.id, u.name ORDER BY open DESC, u.name`, [projectIds]),
  ]);

  return {
    projects: projects.rows[0],
    tasks: tasks.rows[0],
    mine: mine.rows[0].n,
    progress: progress.rows,
    workload: workload.rows,
  };
}

export const workspaceDashboard = async (workspaceId, workspaceRole, userId) =>
  buildDashboard(await visibleProjectIds(workspaceId, workspaceRole, userId), userId);

export const projectDashboard = (projectId, userId) => buildDashboard([projectId], userId);