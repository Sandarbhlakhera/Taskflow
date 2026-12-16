// import { useEffect, useState } from 'react';
// import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
// import { api } from '../api/api';
// import { STATUS_LABEL } from '../constants';
// import { Button, Empty, ErrorMsg, Spinner, inputCls } from '../components/ui';

// const LIMIT = 20;

// const describe = (a) => {
//   const { oldValue: o, newValue: n } = a;
//   switch (a.action) {
//     case 'created': return 'created the task';
//     case 'assigned':
//       if (!n || n === 'Unassigned') return 'removed the assignee';
//       return o && o !== 'Unassigned' ? `changed the assignee from ${o} to ${n}` : `assigned the task to ${n}`;
//     case 'status_changed': return `moved the task from ${STATUS_LABEL[o] || o} to ${STATUS_LABEL[n] || n}`;
//     case 'due_date_changed': return `changed the due date from ${o || 'no date'} to ${n || 'no date'}`;
//     default: return a.action.replace(/_/g, ' ');
//   }
// };

// export default function Activity() {
//   const { wsId } = useOutletContext();
//   const [params, setParams] = useSearchParams();
//   const projectId = params.get('project') || '';
//   const taskId = params.get('task') || '';
//   const [projects, setProjects] = useState([]);
//   const [items, setItems] = useState(null);
//   const [page, setPage] = useState(1);
//   const [more, setMore] = useState(false);
//   const [busy, setBusy] = useState(false);
//   const [err, setErr] = useState('');
//   const [updatedAt, setUpdatedAt] = useState(null);

//   useEffect(() => { api.projects(wsId).then(setProjects).catch(() => {}); }, [wsId]);

//   const fetchPage = (p) => api.activity(wsId, { projectId: projectId || undefined, taskId: taskId || undefined, page: p, limit: LIMIT });

//   const load = (silent = false) => {
//     if (!silent) setItems(null);
//     setErr('');
//     return fetchPage(1)
//       .then((d) => { setItems(d); setPage(1); setMore(d.length === LIMIT); setUpdatedAt(new Date()); })
//       .catch((e) => setErr(e.message));
//   };

//   // Load when the filters change, then keep the list fresh: every 30 seconds, and when you come back to this tab.
//   useEffect(() => {
//     load();
//     const timer = setInterval(() => load(true), 30000);
//     const onFocus = () => load(true);
//     window.addEventListener('focus', onFocus);
//     return () => { clearInterval(timer); window.removeEventListener('focus', onFocus); };
//   }, [wsId, projectId, taskId]);

//   const loadMore = async () => {
//     setBusy(true);
//     try { const d = await fetchPage(page + 1); setItems((x) => [...x, ...d]); setPage(page + 1); setMore(d.length === LIMIT); }
//     catch (e) { setErr(e.message); }
//     setBusy(false);
//   };

//   if (err && !items) return <ErrorMsg message={err} onRetry={() => load()} />;
//   if (!items) return <Spinner />;

//   return (
//     <div className="max-w-3xl space-y-4">
//       <div className="flex items-center justify-between gap-3">
//         <h1 className="text-2xl font-extrabold">Activity</h1>
//         <div className="flex items-center gap-3">
//           {updatedAt && <span className="text-xs text-muted">Updated {updatedAt.toLocaleTimeString()}</span>}
//           <Button variant="ghost" onClick={() => load(true)}>Refresh</Button>
//         </div>
//       </div>
//       <div className="flex flex-wrap items-center gap-2">
//         <select value={projectId} onChange={(e) => setParams(e.target.value ? { project: e.target.value } : {})}
//           aria-label="Filter by project" className={`${inputCls} md:max-w-xs`}>
//           <option value="">All projects</option>
//           {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
//         </select>
//         {taskId && (
//           <span className="flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1 text-sm text-brand-dark">
//             Showing one task
//             <button onClick={() => setParams({})} aria-label="Show all activity" className="font-bold">✕</button>
//           </span>
//         )}
//       </div>
//       {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
//       {!items.length && <Empty title="No activity yet" hint="Creating, assigning and moving tasks will be recorded here." />}
//       <ul className="space-y-2">
//         {items.map((a) => (
//           <li key={a.id} className="rounded-lg border border-line bg-white p-3 text-sm">
//             <p><b>{a.actor}</b> {describe(a)}</p>
//             <p className="mt-1 text-xs text-muted">
//               <Link to={`/projects/${a.projectId}`} className="font-semibold text-brand underline">{a.taskTitle}</Link>
//               {' · '}{a.projectName}{' · '}{new Date(a.createdAt).toLocaleString()}
//             </p>
//           </li>
//         ))}
//       </ul>
//       {more && <Button variant="ghost" onClick={loadMore} disabled={busy} className="w-full">{busy ? 'Loading…' : 'Load more'}</Button>}
//     </div>
//   );
// }





import { useEffect, useRef, useState } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import { api } from '../api/api';
import { STATUS_LABEL } from '../constants';
import { Button, Empty, ErrorMsg, Spinner, inputCls } from '../components/ui';

const PAGE_SIZES = [10, 20, 50];

const ACTION = {
  created: { label: 'Created', style: 'bg-brand-soft text-brand-dark' },
  assigned: { label: 'Assigned', style: 'bg-sky-100 text-sky-800' },
  status_changed: { label: 'Status', style: 'bg-amber-100 text-amber-800' },
  due_date_changed: { label: 'Due date', style: 'bg-slate-100 text-slate-700' },
};

const detail = (a) => {
  const { oldValue: o, newValue: n } = a;
  switch (a.action) {
    case 'created': return 'Task created';
    case 'assigned':
      if (!n || n === 'Unassigned') return 'Assignee removed';
      return o && o !== 'Unassigned' ? `${o} → ${n}` : `Assigned to ${n}`;
    case 'status_changed': return `${STATUS_LABEL[o] || o} → ${STATUS_LABEL[n] || n}`;
    case 'due_date_changed': return `${o || 'No date'} → ${n || 'No date'}`;
    default: return a.action.replace(/_/g, ' ');
  }
};

// 1 … 4 5 6 … 12: always the first, last and nearby pages, with gaps shown as "…".
const pageList = (current, pages) => {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const keep = [...new Set([1, pages, current - 1, current, current + 1])]
    .filter((p) => p >= 1 && p <= pages)
    .sort((a, b) => a - b);
  const out = [];
  keep.forEach((p, i) => { if (i && p - keep[i - 1] > 1) out.push('…'); out.push(p); });
  return out;
};

export default function Activity() {
  const { wsId } = useOutletContext();
  const [params, setParams] = useSearchParams();
  const projectId = params.get('project') || '';
  const taskId = params.get('task') || '';

  const [projects, setProjects] = useState([]);
  const [rows, setRows] = useState(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [updatedAt, setUpdatedAt] = useState(null);
  const pageRef = useRef(1);                       // the current page, readable inside timers without going stale

  useEffect(() => { api.projects(wsId).then(setProjects).catch(() => {}); }, [wsId]);

  // silent = refresh in the background without dimming the table.
  const load = async (p = 1, { silent = false } = {}) => {
    if (!silent) setLoading(true);
    setErr('');
    try {
      const res = await api.workspaceActivity(wsId, { projectId: projectId || undefined, taskId: taskId || undefined, page: p, limit });
      const count = res.meta?.total ?? 0;
      const pages = Math.max(1, Math.ceil(count / limit));
      if (p > pages) return load(pages, { silent });       // the data shrank: go to the last page that exists
      setRows(res.data);
      setTotal(count);
      setPage(p);
      pageRef.current = p;
      setUpdatedAt(new Date());
    } catch (e) {
      setErr(e.message);
    }
    setLoading(false);
  };

  const goTo = (p) => { load(p).then(() => window.scrollTo({ top: 0, behavior: 'smooth' })); };

  // Load when a filter or the page size changes, then keep the CURRENT page fresh:
  // every 30 seconds, and when you come back to this tab.
  useEffect(() => {
    setRows(null);
    load(1);
    const refresh = () => load(pageRef.current, { silent: true });
    const timer = setInterval(refresh, 30000);
    window.addEventListener('focus', refresh);
    return () => { clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, [wsId, projectId, taskId, limit]);

  if (err && !rows) return <ErrorMsg message={err} onRetry={() => load(1)} />;
  if (!rows) return <Spinner />;

  const pages = Math.max(1, Math.ceil(total / limit));
  const from = total === 0 ? 0 : (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  return (
    <div className="mx-auto w-full max-w-[1360px] space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">Activity</h1>
        <p className="mt-1 text-sm text-muted">What changed on tasks across your projects.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-white p-4 shadow-sm">
        <label className="flex items-center gap-2 text-sm font-semibold">
          <span className="text-muted">Project</span>
          <select value={projectId} onChange={(e) => setParams(e.target.value ? { project: e.target.value } : {})}
            aria-label="Filter by project" className={`${inputCls} w-56 font-normal`}>
            <option value="">All projects</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>

        {taskId && (
          <span className="flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1 text-sm text-brand-dark">
            Showing one task
            <button type="button" onClick={() => setParams({})} aria-label="Show all activity" className="font-bold">✕</button>
          </span>
        )}

        <div className="ml-auto flex items-center gap-3">
          {updatedAt && <span className="text-xs text-muted">Updated {updatedAt.toLocaleTimeString()}</span>}
          <Button type="button" variant="ghost" onClick={() => load(pageRef.current, { silent: true })}>Refresh</Button>
        </div>
      </div>

      {err && <p role="alert" className="text-sm text-red-700">{err}</p>}

      {!rows.length ? (
        <Empty title="No activity yet" hint="Creating, assigning and moving tasks will be recorded here." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-line bg-white shadow-sm">
          <div className={`overflow-x-auto transition-opacity ${loading ? 'opacity-60' : ''}`}>
            <table className="w-full min-w-[760px] text-left text-sm">
              <caption className="sr-only">Task activity, newest first</caption>
              <thead className="border-b border-line bg-paper text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">When</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Who</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Action</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Details</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Task</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Project</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((a) => {
                  const kind = ACTION[a.action] || { label: a.action.replace(/_/g, ' '), style: 'bg-slate-100 text-slate-700' };
                  return (
                    <tr key={a.id} className="hover:bg-paper/60">
                      <td className="whitespace-nowrap px-4 py-3 tabular-nums text-muted">{new Date(a.createdAt).toLocaleString()}</td>
                      <td className="px-4 py-3 font-semibold">{a.actor}</td>
                      <td className="px-4 py-3">
                        <span className={`whitespace-nowrap rounded px-2 py-0.5 text-xs font-semibold ${kind.style}`}>{kind.label}</span>
                      </td>
                      <td className="px-4 py-3">{detail(a)}</td>
                      <td className="max-w-[18rem] truncate px-4 py-3">
                        <Link to={`/projects/${a.projectId}`} title={a.taskTitle} className="font-semibold text-brand underline">{a.taskTitle}</Link>
                      </td>
                      <td className="px-4 py-3 text-muted">{a.projectName}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
            <p className="text-sm text-muted">Showing <b className="text-ink">{from}–{to}</b> of <b className="text-ink">{total}</b></p>

            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-sm text-muted">
                Rows per page
                <select value={limit} onChange={(e) => setLimit(+e.target.value)} aria-label="Rows per page" className={`${inputCls} w-20`}>
                  {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>

              {pages > 1 && (
                <nav aria-label="Pagination" className="flex items-center gap-1">
                  <Button type="button" variant="ghost" disabled={page === 1 || loading} onClick={() => goTo(page - 1)}>Previous</Button>
                  {pageList(page, pages).map((p, i) => (p === '…'
                    ? <span key={`gap-${i}`} aria-hidden="true" className="px-1 text-muted">…</span>
                    : (
                      <button key={p} type="button" disabled={loading} onClick={() => goTo(p)}
                        aria-label={`Page ${p}`} aria-current={p === page ? 'page' : undefined}
                        className={`h-9 min-w-9 rounded-md px-2 text-sm font-semibold ${p === page ? 'bg-brand text-white' : 'border border-line bg-white hover:bg-brand-soft'}`}>
                        {p}
                      </button>
                    )))}
                  <Button type="button" variant="ghost" disabled={page === pages || loading} onClick={() => goTo(page + 1)}>Next</Button>
                </nav>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}