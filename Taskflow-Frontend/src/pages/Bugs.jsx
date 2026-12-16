import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { api } from '../api/api';
import { BUG_STATUSES, BUG_STATUS_LABEL, PRIORITIES, PRIORITY_LABEL } from '../constants';
import { Button, ErrorMsg, PriorityBadge, Spinner, inputCls } from '../components/ui';
import { Modal } from '../components/TaskModal';

const STATUS_STYLE = {
  OPEN: 'border border-[#FFDAD6] bg-[#FFDAD6]/60 text-[#93000A]',
  IN_PROGRESS: 'border border-[#F3D7B8] bg-[#FFF4E5] text-[#8A4B08]',
  RESOLVED: 'border border-[#B7E4C7] bg-[#EAF7EE] text-[#166534]',
  CLOSED: 'border border-[#BDC9C6]/60 bg-[#F1F4F3] text-[#3E4947]',
};
const StatusBadge = ({ value }) => (
  <span className={`rounded px-2 py-0.5 text-xs font-semibold ${STATUS_STYLE[value]}`}>{BUG_STATUS_LABEL[value]}</span>
);
const safeUrl = (u) => (/^https?:\/\//i.test(u || '') ? u : null);   // never make a "javascript:" link clickable
const day = (iso) => new Date(iso).toLocaleDateString([], { dateStyle: 'medium' });

function ReportBug({ wsId, onClose, onDone }) {
  const [projects, setProjects] = useState(null);
  const [f, setF] = useState({ projectId: '', title: '', severity: 'MEDIUM', description: '', steps: '', url: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => { api.projects(wsId).then(setProjects).catch((e) => setError(e.message)); }, [wsId]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    const body = { title: f.title, severity: f.severity };
    if (f.description.trim()) body.description = f.description;
    if (f.steps.trim()) body.steps = f.steps;
    if (f.url.trim()) body.url = f.url.trim();
    try { await api.reportBug(+f.projectId, body); onDone(); onClose(); }
    catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <Modal title="Report a bug" onClose={onClose}>
      {projects && !projects.length ? (
        <p className="text-sm text-muted">You are not in any project yet, so there is nothing to report a bug on.</p>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <select required value={f.projectId} onChange={set('projectId')} aria-label="Project" className={inputCls}>
            <option value="">Choose a project…</option>
            {(projects || []).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <input required minLength={3} maxLength={200} value={f.title} onChange={set('title')} aria-label="Title" placeholder="Short summary of the bug" className={inputCls} />
          <select value={f.severity} onChange={set('severity')} aria-label="Severity" className={inputCls}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]} severity</option>)}
          </select>
          <textarea value={f.description} onChange={set('description')} rows={3} aria-label="Description" placeholder="What happened, and what did you expect?" className={inputCls} />
          <textarea value={f.steps} onChange={set('steps')} rows={3} aria-label="Steps to reproduce" placeholder="Steps to reproduce (1. Open… 2. Click…)" className={inputCls} />
          <input type="url" value={f.url} onChange={set('url')} aria-label="Link" placeholder="Link to a screenshot or document (optional)" className={inputCls} />
          <Button type="submit" disabled={busy} className="w-full">{busy ? 'Reporting…' : 'Report bug'}</Button>
        </form>
      )}
    </Modal>
  );
}

function BugDetails({ bugId, onClose, onChanged }) {
  const [bug, setBug] = useState(null);
  const [error, setError] = useState('');
  const load = () => api.bug(bugId).then(setBug).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [bugId]);

  const change = async (body) => {
    setError('');
    try { await api.updateBug(bugId, body); await load(); onChanged(); } catch (e) { setError(e.message); }
  };

  if (!bug) return <Modal title="Bug" onClose={onClose}>{error ? <p role="alert" className="text-sm text-red-700">{error}</p> : <Spinner />}</Modal>;

  return (
    <Modal title={bug.title} onClose={onClose}>
      {error && <p role="alert" className="mb-3 text-sm text-red-700">{error}</p>}
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-muted">
        <StatusBadge value={bug.status} /><PriorityBadge value={bug.severity} />
        <span>{bug.projectName}</span>
      </div>
      <p className="mb-4 text-xs text-muted">Reported by {bug.reporter} on {day(bug.createdAt)}{bug.resolvedAt && ` · resolved ${day(bug.resolvedAt)}`}</p>

      {bug.description && <><h3 className="text-sm font-bold">Description</h3><p className="mb-3 whitespace-pre-wrap text-sm">{bug.description}</p></>}
      {bug.steps && <><h3 className="text-sm font-bold">Steps to reproduce</h3><p className="mb-3 whitespace-pre-wrap text-sm">{bug.steps}</p></>}
      {safeUrl(bug.url) && <p className="mb-3 text-sm"><a href={bug.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline">Open link ↗</a></p>}

      {bug.canManage ? (
        <div className="space-y-3 border-t border-line pt-4">
          <label className="block text-sm font-semibold">Status
            <select value={bug.status} onChange={(e) => change({ status: e.target.value })} className={`${inputCls} mt-1 font-normal`}>
              {BUG_STATUSES.map((s) => <option key={s} value={s}>{BUG_STATUS_LABEL[s]}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold">Severity
            <select value={bug.severity} onChange={(e) => change({ severity: e.target.value })} className={`${inputCls} mt-1 font-normal`}>
              {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold">Assigned to
            <select value={bug.assigneeId ?? ''} onChange={(e) => change({ assigneeId: e.target.value ? +e.target.value : null })} className={`${inputCls} mt-1 font-normal`}>
              <option value="">Unassigned</option>
              {bug.members.map((m) => <option key={m.userId} value={m.userId}>{m.name}</option>)}
            </select>
          </label>
        </div>
      ) : (
        <p className="border-t border-line pt-4 text-sm text-muted">Assigned to: {bug.assignee || 'Nobody yet'}</p>
      )}
    </Modal>
  );
}

export default function Bugs() {
  const { wsId, ws } = useOutletContext();
  const [bugs, setBugs] = useState(null);
  const [projects, setProjects] = useState([]);
  const [err, setErr] = useState('');
  const [f, setF] = useState({ q: '', projectId: '', status: '', severity: '', mine: false });
  const [reporting, setReporting] = useState(false);
  const [openId, setOpenId] = useState(null);

  useEffect(() => { api.projects(wsId).then(setProjects).catch(() => {}); }, [wsId]);

  const load = () => {
    setErr('');
    const params = {};
    if (f.q.trim()) params.q = f.q.trim();
    if (f.projectId) params.projectId = f.projectId;
    if (f.status) params.status = f.status;
    if (f.severity) params.severity = f.severity;
    if (f.mine) params.mine = true;
    return api.bugs(wsId, params).then(setBugs).catch((e) => setErr(e.message));
  };

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [wsId, f]);

  const workspaceName = ws?.name || 'Workspace';
  const bugCount = bugs?.length ?? 0;

  if (err && !bugs) return <ErrorMsg message={err} onRetry={load} />;

  return (
    <main className="mx-auto flex w-full max-w-[1360px] flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Page heading and primary action */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#181C1C] sm:text-4xl">
            Bugs
          </h1>
          <span className="inline-flex items-center rounded-full border border-[#BDC9C6]/70 bg-[#F1F4F3] px-3 py-1 text-xs font-medium text-[#3E4947]">
            {workspaceName}
          </span>
        </div>

        <Button
          onClick={() => setReporting(true)}
          className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-[#005C55] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0F766E] sm:self-auto"
        >
          <span aria-hidden="true" className="text-base leading-none">＋</span>
          Report a bug
        </Button>
      </section>

      <section
        aria-label="Bug filters"
        className="rounded-xl border border-[#BDC9C6]/60 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Search bugs</span>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-[#6E7977]"
            >
              ⌕
            </span>
            <input
              type="search"
              value={f.q}
              onChange={(e) => setF({ ...f, q: e.target.value })}
              aria-label="Search bugs"
              placeholder="Search bugs"
              className="w-full rounded-full border border-[#BDC9C6]/60 bg-[#F1F4F3] py-2.5 pl-11 pr-4 text-sm text-[#181C1C] outline-none transition placeholder:text-[#6E7977] focus:border-[#005C55] focus:bg-white focus:ring-2 focus:ring-[#005C55]/10"
            />
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={f.projectId}
              onChange={(e) => setF({ ...f, projectId: e.target.value })}
              aria-label="Filter by project"
              className="min-w-[145px] rounded-full border border-[#BDC9C6]/60 bg-[#F1F4F3] px-4 py-2.5 text-sm text-[#181C1C] outline-none transition focus:border-[#005C55] focus:bg-white focus:ring-2 focus:ring-[#005C55]/10"
            >
              <option value="">All projects</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>

            <select
              value={f.status}
              onChange={(e) => setF({ ...f, status: e.target.value })}
              aria-label="Filter by status"
              className="min-w-[140px] rounded-full border border-[#BDC9C6]/60 bg-[#F1F4F3] px-4 py-2.5 text-sm text-[#181C1C] outline-none transition focus:border-[#005C55] focus:bg-white focus:ring-2 focus:ring-[#005C55]/10"
            >
              <option value="">All statuses</option>
              {BUG_STATUSES.map((s) => <option key={s} value={s}>{BUG_STATUS_LABEL[s]}</option>)}
            </select>

            <select
              value={f.severity}
              onChange={(e) => setF({ ...f, severity: e.target.value })}
              aria-label="Filter by severity"
              className="min-w-[145px] rounded-full border border-[#BDC9C6]/60 bg-[#F1F4F3] px-4 py-2.5 text-sm text-[#181C1C] outline-none transition focus:border-[#005C55] focus:bg-white focus:ring-2 focus:ring-[#005C55]/10"
            >
              <option value="">All severities</option>
              {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
            </select>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#BDC9C6]/40 pt-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#3E4947]">
            <input
              type="checkbox"
              checked={f.mine}
              onChange={(e) => setF({ ...f, mine: e.target.checked })}
              className="h-4 w-4 rounded border-[#BDC9C6] text-[#005C55] focus:ring-[#005C55]"
            />
            My bugs
          </label>
          <span className="text-xs font-medium tabular-nums text-[#6E7977]">
            {bugs ? `${bugCount} ${bugCount === 1 ? 'bug' : 'bugs'}` : 'Loading bugs…'}
          </span>
        </div>
      </section>

      <section aria-label="Bugs list" className="flex flex-col gap-3">
        {err && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{err}</p>}

        {!bugs ? (
          <div className="flex justify-center rounded-xl border border-[#BDC9C6]/50 bg-white py-12">
            <Spinner />
          </div>
        ) : !bugs.length ? (
          <div className="rounded-xl border border-dashed border-[#BDC9C6] bg-white px-5 py-14 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#F1F4F3] text-xl text-[#466460]" aria-hidden="true">
              !
            </div>
            <h2 className="font-display text-lg font-semibold text-[#181C1C]">No bugs found</h2>
            <p className="mt-1 text-sm text-[#6E7977]">Change the filters, or report a bug.</p>
            <button
              type="button"
              onClick={() => setF({ q: '', projectId: '', status: '', severity: '', mine: false })}
              className="mt-4 text-sm font-semibold text-[#005C55] hover:text-[#0F766E]"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-[#BDC9C6]/60 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] text-left text-sm">
                <caption className="sr-only">Reported bugs, newest first</caption>
                <thead className="border-b border-[#BDC9C6]/60 bg-[#F1F4F3] text-xs uppercase tracking-wide text-[#6E7977]">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Bug</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Project</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Severity</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Reported by</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Assigned to</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Reported</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#BDC9C6]/40">
                  {bugs.map((b) => (
                    <tr
                      key={b.id}
                      onClick={() => setOpenId(b.id)}
                      className="cursor-pointer transition hover:bg-[#F7FAF8]"
                    >
                      <td className="max-w-[22rem] px-4 py-3">
                        <button
                          type="button"
                          title={b.title}
                          onClick={(e) => { e.stopPropagation(); setOpenId(b.id); }}
                          className="block max-w-full truncate text-left font-semibold text-[#181C1C] hover:text-[#005C55] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005C55]"
                        >
                          {b.title}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-[#466460]">{b.projectName}</td>
                      <td className="px-4 py-3"><StatusBadge value={b.status} /></td>
                      <td className="px-4 py-3"><PriorityBadge value={b.severity} /></td>
                      <td className="px-4 py-3">{b.reporter}</td>
                      <td className="px-4 py-3">
                        {b.assignee || <span className="text-[#81938F]">Unassigned</span>}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 tabular-nums text-[#6E7977]">{day(b.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {reporting && <ReportBug wsId={wsId} onClose={() => setReporting(false)} onDone={load} />}
      {openId && <BugDetails bugId={openId} onClose={() => setOpenId(null)} onChanged={load} />}
    </main>
  );
}
