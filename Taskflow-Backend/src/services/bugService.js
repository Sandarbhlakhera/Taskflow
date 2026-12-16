import { pool } from "../config/db.js";
import * as Bug from '../models/Bug.js';
import * as Project from '../models/Project.js';
import * as ProjectMember from '../models/ProjectMember.js';
import * as WorkspaceMember from '../models/WorkspaceMember.js';
import {notifyUsers} from '../services/notificationService.js';
import ApiError from '../utils/ApiError.js';

const STATUS_LABEL = { OPEN: 'Open', IN_PROGRESS: 'In progress', RESOLVED: 'Resolved', CLOSED: 'Closed' };

async function withTransaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function loadBug(bugId, user) {
  const bug = await Bug.findById(bugId);
  if (!bug) throw new ApiError(404, 'Bug not found.');
  const project = await Project.findById(bug.projectId);
  const wm = await WorkspaceMember.find(project.workspaceId, user.id);
  const projectRole = await ProjectMember.getRole(project.id, user.id);
  const isAdmin = wm?.status === 'ACTIVE' && wm.role === 'ADMIN';
  if (wm?.status !== 'ACTIVE' || (!isAdmin && projectRole === undefined)) {
    throw new ApiError(403, 'You do not have access to this bug.');
  }
  return { bug, project, canManage: isAdmin || projectRole === 'MANAGER' };
}

export const reportBug = (project, actor, data) =>
  withTransaction(async (client) => {
    const bug = await Bug.create({ projectId: project.id, reportedBy: actor.id, ...data }, client);
    await notifyUsers(client, [project.managerId], actor.id, {
      type: 'bug', message: `${actor.name} reported a bug in ${project.name}: "${bug.title}".`,
    });
    return bug;
 });

export const listBugs = (workspaceId, workspaceRole, user, filters) => Bug.list({ workspaceId, userId: user.id, isAdmin: workspaceRole === 'ADMIN', ...filters });

export const getBug = async (bugId, user) => {
  const { bug, project, canManage } = await loadBug(bugId, user);
  return { ...bug, canManage, members: await ProjectMember.listByProject(project.id) };
};

export const updateBug = async (bugId, user, data) => {
  const { bug, project, canManage } = await loadBug(bugId, user);
  if (!canManage) throw new ApiError(403, 'Only a project manager or workspace admin can update a bug.');
  if (data.assigneeId && !(await ProjectMember.isMember(project.id, data.assigneeId))) {
    throw new ApiError(400, 'The assignee must be a member of this project.');
  }

  return withTransaction(async (client) => {
    const updated = await Bug.update(bug.id, data, client);

    if (data.assigneeId !== undefined && data.assigneeId !== bug.assigneeId && updated.assigneeId) {
      await notifyUsers(client, [updated.assigneeId], user.id, {
        type: 'bug', message: `${user.name} assigned you the bug "${updated.title}".`,
      });
    }
    if (data.status && data.status !== bug.status) {
      await notifyUsers(client, [updated.reportedBy], user.id, {
        type: 'bug', message: `${user.name} changed the status of your bug "${updated.title}" to ${STATUS_LABEL[data.status]}.`,
      });
    }
    return updated;
  });
};