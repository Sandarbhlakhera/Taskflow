import * as Dashboard from '../models/Dashboard.js';

export const workspaceDashboard = async (req, res) => {
  const data = await Dashboard.workspaceDashboard(req.workspaceId, req.workspaceRole, req.user.id);
  res.json({ success: true, data: { scope: 'workspace', workspaceId: req.workspaceId, ...data } });
};

export const projectDashboard = async (req, res) => {
  const data = await Dashboard.projectDashboard(req.project.id, req.user.id);
  res.json({ success: true, data: { scope: 'project', projectId: req.project.id, ...data } });
};