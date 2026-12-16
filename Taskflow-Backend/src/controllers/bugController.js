import * as bugService from '../services/bugService.js';
import ApiError from '../utils/ApiError.js';

const SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

const parseId = (value, label = 'id') => {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) throw new ApiError(400, `Invalid ${label}.`);
  return n;
};
const oneOf = (v, list, label) => {
  if (!list.includes(v)) throw new ApiError(400, `${label} must be one of: ${list.join(', ')}.`);
  return v;
};
const cleanTitle = (v) => {
  const s = typeof v === 'string' ? v.trim() : '';
  if (s.length < 3 || s.length > 200) throw new ApiError(400, 'The title must be 3 to 200 characters.');
  return s;
};
const cleanText = (v, label) => {
  if (v === null || v === '') return null;
  if (typeof v !== 'string' || v.length > 5000) throw new ApiError(400, `${label} must be text up to 5000 characters.`);
  return v.trim() || null;
};

const cleanUrl = (v) => {
  if (v === null || v === '') return null;
  try {
    const u = new URL(String(v).trim());
    if ((u.protocol === 'http:' || u.protocol === 'https:') && String(v).length <= 2048) return String(v).trim();
  } catch {}
  throw new ApiError(400, 'The link must be a valid http:// or https:// address.');
};

export const reportBug = async (req, res) => {
  const b = req.body;
  const data = { title: cleanTitle(b.title) };
  if (b.description !== undefined) data.description = cleanText(b.description, 'The description');
  if (b.steps !== undefined) data.steps = cleanText(b.steps, 'The steps');
  if (b.severity !== undefined) data.severity = oneOf(b.severity, SEVERITIES, 'severity');
  if (b.url !== undefined) data.url = cleanUrl(b.url);
  res.status(201).json({ success: true, data: await bugService.reportBug(req.project, req.user, data) });
};

export const listBugs = async (req, res) => {
  const q = req.query;
  const limit = Math.min(Math.max(Math.floor(Number(q.limit)) || 50, 1), 100);
  const page = Math.max(Math.floor(Number(q.page)) || 1, 1);
  const filters = { limit, offset: (page - 1) * limit };
  if (q.q) filters.q = String(q.q).trim();
  if (q.projectId) filters.projectId = parseId(q.projectId, 'projectId');
  if (q.status) filters.status = oneOf(q.status, STATUSES, 'status');
  if (q.severity) filters.severity = oneOf(q.severity, SEVERITIES, 'severity');
  if (q.mine === 'true') filters.mine = true;
  const data = await bugService.listBugs(req.workspaceId, req.workspaceRole, req.user, filters);
  res.json({ success: true, data, meta: { page, limit } });
};

export const getBug = async (req, res) => {
  res.json({ success: true, data: await bugService.getBug(parseId(req.params.id, 'bug id'), req.user) });
};

export const updateBug = async (req, res) => {
  const b = req.body;
  const data = {};
  if (b.status !== undefined) data.status = oneOf(b.status, STATUSES, 'status');
  if (b.severity !== undefined) data.severity = oneOf(b.severity, SEVERITIES, 'severity');
  if (b.assigneeId !== undefined) data.assigneeId = b.assigneeId === null ? null : parseId(b.assigneeId, 'assigneeId');
  if (Object.keys(data).length === 0) throw new ApiError(400, 'Send at least one field to update.');
  res.json({ success: true, data: await bugService.updateBug(parseId(req.params.id, 'bug id'), req.user, data) });
};