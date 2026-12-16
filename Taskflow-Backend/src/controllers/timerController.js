import * as timerService from '../services/timerService.js';
import ApiError from '../utils/ApiError.js';

const parseId = (value, label = 'id') => {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) throw new ApiError(400, `Invalid ${label}.`);
  return n;
};

const cleanNote = (v) => {
  if (v === null) return null;
  if (typeof v !== 'string' || v.length > 500) throw new ApiError(400, 'A note must be text up to 500 characters.');
  return v.trim() || null;                      
};

const parseMoment = (v, label) => {
  const d = typeof v === 'string' ? new Date(v) : null;
  if (!d || Number.isNaN(d.getTime())) throw new ApiError(400, `${label} must be a valid date and time.`);
  return d;
};

const canManage = (req) => req.projectRole === 'MANAGER' || req.workspaceRole === 'ADMIN';

export const startTimer = async (req, res) => {
  res.status(201).json({ success: true, data: await timerService.startTimer(req.task, req.user) });
};

export const activeTimers = async (req, res) => {
  const projectId = req.query.projectId ? parseId(req.query.projectId, 'projectId') : null;
  res.json({ success: true, data: await timerService.activeTimers(req.user, projectId) });
};

export const pauseTimer = async (req, res) => {
  res.json({ success: true, data: await timerService.pauseTimer(req.user, parseId(req.params.entryId, 'timer id')) });
};
export const resumeTimer = async (req, res) => {
  res.json({ success: true, data: await timerService.resumeTimer(req.user, parseId(req.params.entryId, 'timer id')) });
};
export const stopTimer = async (req, res) => {
  res.json({ success: true, data: await timerService.stopTimer(req.user, parseId(req.params.entryId, 'timer id')) });
};

export const taskTime = async (req, res) => {
  const limit = Math.min(Math.max(Math.floor(Number(req.query.limit)) || 50, 1), 100);
  const page = Math.max(Math.floor(Number(req.query.page)) || 1, 1);
  const data = await timerService.taskTime(req.task, { limit, offset: (page - 1) * limit });
  res.json({ success: true, data, meta: { page, limit } });
};

export const editNote = async (req, res) => {
  if (req.body.note === undefined) throw new ApiError(400, 'Send a note.');
  const data = await timerService.editNote(req.task, req.user, parseId(req.params.entryId, 'entry id'), cleanNote(req.body.note));
  res.json({ success: true, data });
};

export const deleteEntry = async (req, res) => {
  await timerService.deleteEntry(req.task, req.user, parseId(req.params.entryId, 'entry id'), canManage(req));
  res.json({ success: true, message: 'Time entry deleted.' });
};

export const timesheet = async (req, res) => {
  const from = parseMoment(req.query.from, 'from');
  const to = parseMoment(req.query.to, 'to');
  if (to <= from) throw new ApiError(400, '"to" must be after "from".');
  if (to - from > 62 * 24 * 60 * 60 * 1000) throw new ApiError(400, 'Choose a range of 62 days or less.');
  const scope = req.query.scope === 'team' ? 'team' : 'me';
  const data = await timerService.timesheet(req.user, req.workspaceId, req.workspaceRole, scope, from.toISOString(), to.toISOString());
  res.json({ success: true, data });
};