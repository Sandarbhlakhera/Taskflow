import * as TimeEntry from '../models/TimeEntry.js';
import ApiError from '../utils/ApiError.js';

async function ownTimer(entryId, actor) {
  const entry = await TimeEntry.findById(entryId);
  if (!entry) throw new ApiError(404, 'Timer not found.');
  if (entry.userId !== actor.id) throw new ApiError(403, 'You can only control your own timers.');
  return entry;
}

export const startTimer = async (task, actor) => {
  const existing = await TimeEntry.hasUserTrackedTask(actor.id, task.id);

if (existing) {
  throw new ApiError(
    409,
    'You have already tracked time on this task. You cannot start it again.'
  );
}

  if (task.isArchived) {
    throw new ApiError(400, 'This task is archived. Restore it first.');
  }

  if (await TimeEntry.countActiveByUser(actor.id) > 0) {
    throw new ApiError(
      409,
      'You already have an active timer. Stop it before starting another.'
    );
  }
  try {
    return await TimeEntry.start({
      taskId: task.id,
      userId: actor.id,
    });
  } catch (err) {
    if (err.code === '23505') {
      throw new ApiError(
        409,
        'You already have an active timer. Stop it before starting another.'
      );
    }
    throw err;
  }
};

export const pauseTimer = async (actor, entryId) => {
  const entry = await ownTimer(entryId, actor);
  if (entry.status === 'STOPPED') throw new ApiError(400, 'This timer is already stopped.');
  if (entry.status === 'PAUSED') throw new ApiError(400, 'This timer is already paused.');
  return TimeEntry.pause(entry.id);
};

export const resumeTimer = async (actor, entryId) => {
  const entry = await ownTimer(entryId, actor);
  if (entry.status === 'STOPPED') throw new ApiError(400, 'This timer is already stopped.');
  if (entry.status === 'RUNNING') throw new ApiError(400, 'This timer is already running.');
  return TimeEntry.resume(entry.id);
};

export const stopTimer = async (actor, entryId) => {
  const entry = await ownTimer(entryId, actor);
  if (entry.status === 'STOPPED') throw new ApiError(400, 'This timer is already stopped.');
  return TimeEntry.stop(entry.id);
};

export const activeTimers = (actor, projectId) => TimeEntry.listActiveByUser(actor.id, projectId);

export const taskTime = async (task, paging) => ({...(await TimeEntry.totalsByTask(task.id)),entries: await TimeEntry.listByTask(task.id, paging),});

async function loadEntry(task, entryId) {
  const entry = await TimeEntry.findById(entryId);
  if (!entry || entry.taskId !== task.id) throw new ApiError(404, 'Time entry not found.');
  return entry;
}

export const editNote = async (task, actor, entryId, note) => {
  const entry = await loadEntry(task, entryId);
  if (entry.userId !== actor.id) throw new ApiError(403, 'You can only edit your own time entries.');
  return TimeEntry.updateNote(entry.id, note);
};

export const deleteEntry = async (task, actor, entryId, canManage) => {
  const entry = await loadEntry(task, entryId);
  if (entry.userId !== actor.id && !canManage) throw new ApiError(403, 'You can only delete your own time entries.');
  await TimeEntry.remove(entry.id);
};

export const timesheet = async (actor, workspaceId, workspaceRole, scope, from, to) => {
  const isAdmin = workspaceRole === 'ADMIN';
  const canViewTeam = isAdmin || (await TimeEntry.managesAnyProject(actor.id, workspaceId));
  const entries = scope === 'team' && canViewTeam ? await TimeEntry.listForTeam({ userId: actor.id, workspaceId, isAdmin, from, to }) : await TimeEntry.listForUser({ userId: actor.id, workspaceId, from, to });
  return { entries, totalSeconds: entries.reduce((sum, e) => sum + e.seconds, 0), canViewTeam };
};

