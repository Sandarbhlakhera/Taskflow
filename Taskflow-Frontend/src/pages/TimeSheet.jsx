// import { Fragment, useEffect, useState } from 'react';
// import { Link, useOutletContext } from 'react-router-dom';
// import { api } from '../api/api';
// import { useTimers } from '../context/TimerContext';
// import { formatCompact, liveSeconds, useNow } from '../utils/duration';
// import TimerPanel from '../components/TimerPanel';
// import { Button, Empty, ErrorMsg, Spinner, inputCls } from '../components/ui';
// import PlayIcon from '../assets/PlayIcon.webp'

// const DAY = 864e5;
// const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
// const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
// const mondayOf = (d) => { const x = startOfDay(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
// const dayLabel = (d) => d.toLocaleDateString([], { weekday: 'short', day: 'numeric' });
// const clock = (iso) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
// const cell = (s) => (s > 0 ? formatCompact(s) : '–');

// export default function Timesheet() {
//   const { wsId } = useOutletContext();
//   const { timers, refresh } = useTimers();
//   const [weekStart, setWeekStart] = useState(() => mondayOf(new Date()));
//   const [entries, setEntries] = useState(null);
//   const [err, setErr] = useState('');
//   const [open, setOpen] = useState({});              
//   const [edit, setEdit] = useState(null);           
//   const [busy, setBusy] = useState(false);
//   const now = useNow((entries || []).some((e) => e.status === 'RUNNING'));   

//   const load = () =>
//     api.timesheet(wsId, weekStart.toISOString(), addDays(weekStart, 7).toISOString())
//       .then((r) => { setErr(''); setEntries(r.entries.map((e) => ({ ...e, receivedAt: performance.now() }))); })
//       .catch((e) => setErr(e.message));

//   useEffect(() => { setEntries(null); }, [wsId, weekStart]);
//   useEffect(() => { load(); }, [wsId, weekStart, timers]);     

//   const act = async (fn) => {
//     setBusy(true);
//     try { await fn(); setErr(''); } catch (e) { setErr(e.message); }
//     setBusy(false);
//   };
//   const saveNote = () => act(async () => { await api.editTimeNote(edit.taskId, edit.id, edit.text); setEdit(null); await load(); });
//   const remove = (e) => {
//     if (window.confirm('Delete this timer?')) act(async () => { await api.deleteTimeEntry(e.taskId, e.id); await Promise.all([load(), refresh()]); });
//   };

//   if (err && !entries) return <ErrorMsg message={err} onRetry={load} />;

//   const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
//   const thisWeek = weekStart.getTime() === mondayOf(new Date()).getTime();

//   const byTask = new Map();
//   (entries || []).forEach((e) => {
//     const s = liveSeconds(e, now);
//     const idx = Math.round((startOfDay(e.startedAt) - weekStart) / DAY);
//     if (!byTask.has(e.taskId)) {
//       byTask.set(e.taskId, { taskId: e.taskId, title: e.taskTitle, projectId: e.projectId, project: e.projectName, days: Array(7).fill(0), total: 0, items: [], active: false });
//     }
//     const r = byTask.get(e.taskId);
//     if (idx >= 0 && idx < 7) r.days[idx] += s;
//     r.total += s;
//     r.items.push({ ...e, s });
//     if (e.status !== 'STOPPED') r.active = true;
//   });
//   const rows = [...byTask.values()].sort((a, b) => b.total - a.total);
//   const dayTotals = days.map((_, i) => rows.reduce((sum, r) => sum + r.days[i], 0));
//   const weekTotal = rows.reduce((sum, r) => sum + r.total, 0);

//   return (
//     <div className="mx-auto w-full max-w-[1360px] space-y-5">
//       <div>
//         <h1 className="text-2xl font-extrabold">Timesheet</h1>
//         <p className="mt-1 text-sm text-muted">Start timers and see the time you tracked on each task.</p>
//       </div>

//       <TimerPanel wsId={wsId} />

//       <div className="flex flex-wrap items-center justify-between gap-3">
//         <h2 className="text-lg font-bold">
//           {days[0].toLocaleDateString([], { day: 'numeric', month: 'short' })} – {days[6].toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })}
//         </h2>
//         <div className="flex items-center gap-2">
//           <Button type="button" variant="ghost" onClick={() => setWeekStart(addDays(weekStart, -7))}>← Previous</Button>
//           <Button type="button" variant="ghost" disabled={thisWeek} onClick={() => setWeekStart(mondayOf(new Date()))}>This week</Button>
//           <Button type="button" variant="ghost" onClick={() => setWeekStart(addDays(weekStart, 7))}>Next →</Button>
//         </div>
//       </div>

//       {err && <p role="alert" className="text-sm text-red-700">{err}</p>}

//       {!entries ? <Spinner /> : !rows.length ? (
//         <Empty title="No time tracked this week" hint="Choose a task above and press Start. Your tasks appear here once they have a timer." />
//       ) : (
//         <div className="overflow-x-auto rounded-xl border border-line bg-white shadow-sm">
//           <table className="w-full min-w-[860px] text-left text-sm">
//             <caption className="sr-only">Time tracked per task for the week</caption>
//             <thead className="border-b border-line bg-paper text-xs uppercase tracking-wide text-muted">
//               <tr>
//                 <th scope="col" className="px-4 py-3 font-semibold">Task</th>
//                 {days.map((d) => <th key={d.toISOString()} scope="col" className="px-3 py-3 text-right font-semibold">{dayLabel(d)}</th>)}
//                 <th scope="col" className="px-4 py-3 text-right font-semibold">Total</th>
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-line">
//               {rows.map((r) => (
//                 <Fragment key={r.taskId}>
//                   <tr className="hover:bg-paper/60">
//                     <td className="px-4 py-3">
//                       <button type="button" aria-expanded={!!open[r.taskId]} onClick={() => setOpen({ ...open, [r.taskId]: !open[r.taskId] })}
//                         className="flex items-center gap-2 text-left font-semibold">
//                         <span aria-hidden="true" className="text-xs text-muted">{open[r.taskId] ? '▼' : (<img src={PlayIcon} className="h-3 w-3 object-contain"/>)}</span>
//                         {r.active && <span aria-label="Timer active" className="h-2 w-2 animate-pulse rounded-full bg-brand" />}
//                         {r.title}
//                       </button>
//                       <p className="pl-6 text-xs text-muted">
//                         <Link to={`/projects/${r.projectId}`} className="underline">{r.project}</Link> · {r.items.length} {r.items.length === 1 ? 'timer' : 'timers'}
//                       </p>
//                     </td>
//                     {r.days.map((s, i) => <td key={i} className="px-3 py-3 text-right tabular-nums text-muted">{cell(s)}</td>)}
//                     <td className="px-4 py-3 text-right font-bold tabular-nums">{formatCompact(r.total)}</td>
//                   </tr>

//                   {open[r.taskId] && (
//                     <tr>
//                       <td colSpan={9} className="bg-paper/50 px-4 py-3">
//                         <ul className="space-y-2">
//                           {r.items.map((e) => (
//                             <li key={e.id} className="rounded-md border border-line bg-white p-3">
//                               <div className="flex flex-wrap items-center justify-between gap-2">
//                                 <span>
//                                   {new Date(e.startedAt).toLocaleDateString([], { day: 'numeric', month: 'short' })}, {clock(e.startedAt)} – {e.endedAt ? clock(e.endedAt) : e.status === 'PAUSED' ? 'paused' : 'now'}
//                                   {e.status !== 'STOPPED' && <span className="ml-2 rounded bg-brand-soft px-1.5 py-0.5 text-xs font-semibold text-brand-dark">{e.status === 'RUNNING' ? 'Running' : 'Paused'}</span>}
//                                 </span>
//                                 <span className="font-semibold tabular-nums">{formatCompact(e.s)}</span>
//                               </div>

//                               {edit?.id === e.id ? (
//                                 <div className="mt-2 flex gap-2">
//                                   <input value={edit.text} onChange={(ev) => setEdit({ ...edit, text: ev.target.value })} maxLength={500}
//                                     aria-label="Note" placeholder="What did you work on?" className={inputCls} />
//                                   <Button type="button" disabled={busy} onClick={saveNote}>Save</Button>
//                                   <Button type="button" variant="ghost" onClick={() => setEdit(null)}>Cancel</Button>
//                                 </div>
//                               ) : (
//                                 <>
//                                   {e.note && <p className="mt-1 text-muted">{e.note}</p>}
//                                   <div className="mt-1 flex gap-3 text-xs font-semibold">
//                                     <button type="button" onClick={() => setEdit({ id: e.id, taskId: e.taskId, text: e.note || '' })} className="text-brand underline">{e.note ? 'Edit note' : 'Add note'}</button>
//                                     <button type="button" onClick={() => remove(e)} className="text-red-700 underline">Delete</button>
//                                   </div>
//                                 </>
//                               )}
//                             </li>
//                           ))}
//                         </ul>
//                       </td>
//                     </tr>
//                   )}
//                 </Fragment>
//               ))}
//             </tbody>
//             <tfoot className="border-t-2 border-line bg-paper font-bold">
//               <tr>
//                 <th scope="row" className="px-4 py-3 text-left">Total</th>
//                 {dayTotals.map((s, i) => <td key={i} className="px-3 py-3 text-right tabular-nums">{cell(s)}</td>)}
//                 <td className="px-4 py-3 text-right tabular-nums">{formatCompact(weekTotal)}</td>
//               </tr>
//             </tfoot>
//           </table>
//         </div>
//       )}
//     </div>
//   );
// }




import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { api } from '../api/api';
import { STATUSES, STATUS_LABEL } from '../constants';
import { useTimers } from '../context/TimerContext';
import { formatCompact, liveSeconds, useNow } from '../utils/duration';
import TimerPanel from '../components/TimerPanel';
import { Button, Empty, ErrorMsg, Spinner, inputCls } from '../components/ui';
import PlayIcon from '../assets/PlayIcon.webp'

const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const mondayOf = (d) => { const x = startOfDay(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const shortDate = (iso) => new Date(iso).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' });
const clock = (iso) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const TASK_STYLE = {
  TODO: 'bg-slate-100 text-slate-700',
  IN_PROGRESS: 'bg-sky-100 text-sky-800',
  IN_REVIEW: 'bg-amber-100 text-amber-800',
  COMPLETED: 'bg-green-50 text-green-700',
};

const RANK = { RUNNING: 0, PAUSED: 1, STOPPED: 2 };
const PER_PAGE = [6, 12, 24];

const svg = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', className: 'h-4 w-4 shrink-0', 'aria-hidden': true };
const UserIcon = () => <svg {...svg}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></svg>;
const ClockIcon = () => <svg {...svg}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;

const Row = ({ label, children }) => (
  <div className="flex items-start justify-between gap-4 text-sm">
    <dt className="text-muted">{label}</dt>
    <dd className="min-w-0 truncate text-right font-medium">{children}</dd>
  </div>
);

export default function Timesheet() {
  const { wsId, wsRole, user } = useOutletContext();
  const { timers, refresh } = useTimers();
  const isAdmin = wsRole === 'ADMIN';

  const [weekStart, setWeekStart] = useState(() => mondayOf(new Date()));
  const [scope, setScope] = useState('me');                  
  const [entries, setEntries] = useState(null);
  const [canViewTeam, setCanViewTeam] = useState(false);
  const [err, setErr] = useState('');
  const [open, setOpen] = useState({});                     
  const [edit, setEdit] = useState(null);              
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState('');      
  const [perPage, setPerPage] = useState(12);
  const [page, setPage] = useState(1);
  const now = useNow((entries || []).some((e) => e.status === 'RUNNING')); 

  const load = () =>
    api.timesheet(wsId, weekStart.toISOString(), addDays(weekStart, 7).toISOString(), scope)
      .then((r) => {
        setErr('');
        setCanViewTeam(r.canViewTeam);
        setEntries(r.entries.map((e) => ({ ...e, receivedAt: performance.now() })));
      })
      .catch((e) => setErr(e.message));

  useEffect(() => { setEntries(null); }, [wsId, weekStart, scope]);
  useEffect(() => { load(); }, [wsId, weekStart, scope, timers]);          
  useEffect(() => { setPage(1); }, [wsId, weekStart, scope, q, statusFilter, perPage]);

  const act = async (fn) => {
    setBusy(true);
    try { await fn(); setErr(''); } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  const saveNote = () => act(async () => { await api.editTimeNote(edit.taskId, edit.id, edit.text); setEdit(null); await load(); });
  const remove = (e) => {
    if (window.confirm('Delete this timer?')) act(async () => { await api.deleteTimeEntry(e.taskId, e.id); await Promise.all([load(), refresh()]); });
  };

  if (err && !entries) return <ErrorMsg message={err} onRetry={load} />;

  const groups = new Map();
  (entries || []).forEach((e) => {
    const s = liveSeconds(e, now);
    const key = `${e.taskId}-${e.userId}`;
    if (!groups.has(key)) {
      groups.set(key, {
        key, taskId: e.taskId, title: e.taskTitle, projectId: e.projectId, project: e.projectName,
        taskStatus: e.taskStatus, assignee: e.assignee,                 
        userId: e.userId, user: e.user,                              
        total: 0, items: [], first: e.startedAt, last: e.endedAt || e.startedAt, timerState: 'STOPPED',
      });
    }
    const g = groups.get(key);
    g.total += s;
    g.items.push({ ...e, s });
    if (new Date(e.startedAt) < new Date(g.first)) g.first = e.startedAt;
    if (new Date(e.endedAt || e.startedAt) > new Date(g.last)) g.last = e.endedAt || e.startedAt;
    if (RANK[e.status] < RANK[g.timerState]) g.timerState = e.status;
  });
  const cards = [...groups.values()];
  const needle = q.trim().toLowerCase();
  const filtered = cards
    .filter((g) => (!statusFilter || g.taskStatus === statusFilter)
      && (!needle || [g.title, g.project, g.user, g.assignee || ''].some((t) => t.toLowerCase().includes(needle))))
    .sort((a, b) => RANK[a.timerState] - RANK[b.timerState] || new Date(b.last) - new Date(a.last));

  const pages = Math.max(1, Math.ceil(filtered.length / perPage));
  const current = Math.min(page, pages);
  const shown = filtered.slice((current - 1) * perPage, current * perPage);

  const all = entries || [];
  const weekTotal = cards.reduce((sum, g) => sum + g.total, 0);
  const stats = [
    { label: 'Tasks tracked', value: cards.length, color: 'text-blue-600' },
    { label: 'Timers', value: all.length, color: 'text-ink' },
    { label: 'Running', value: all.filter((e) => e.status === 'RUNNING').length, color: 'text-green-600' },
    { label: 'Paused', value: all.filter((e) => e.status === 'PAUSED').length, color: 'text-amber-600' },
    { label: 'This week', value: formatCompact(weekTotal), color: 'text-purple-600' },
  ];

  const thisWeek = weekStart.getTime() === mondayOf(new Date()).getTime();
  const weekEnd = addDays(weekStart, 6);
  const rangeText = `${weekStart.toLocaleDateString([], { day: 'numeric', month: 'short' })} – ${weekEnd.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })}`;
  const clearFilters = () => { setQ(''); setStatusFilter(''); };

  const renderCard = (g) => {
    const a = shortDate(g.first);
    const b = shortDate(g.last);
    return (
      <article key={g.key} className="flex flex-col gap-3 rounded-xl border border-line bg-white p-5 shadow-sm">
        <header className="flex items-start justify-between gap-3">
          <h3 className="flex min-w-0 items-start gap-2 break-words text-base font-bold leading-snug">
            {g.timerState !== 'STOPPED' && (
              <span role="img" aria-label={g.timerState === 'RUNNING' ? 'A timer is running' : 'A timer is paused'}
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${g.timerState === 'RUNNING' ? 'animate-pulse bg-green-600' : 'bg-amber-600'}`} />
            )}
            <span className="min-w-0">{g.title}</span>
          </h3>
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${TASK_STYLE[g.taskStatus] || TASK_STYLE.TODO}`}>
            {STATUS_LABEL[g.taskStatus] || '—'}
          </span>
        </header>

        <p className="flex items-center gap-2 text-sm text-muted">
          <UserIcon /> {g.assignee ? <>Assigned to <b className="text-ink">{g.assignee}</b></> : 'Unassigned'}
        </p>

        <dl className="space-y-2">
          <div className="flex items-start justify-between gap-4 text-sm">
            <dt className="flex items-center gap-2"><ClockIcon /> Total time</dt>
            <dd className="font-bold tabular-nums text-brand">{formatCompact(g.total)}</dd>
          </div>
          <Row label="Tracked by">{g.user}{g.userId === user.id && ' (you)'}</Row>
          <Row label="Period">{a === b ? a : `${a} – ${b}`}</Row>
          <Row label="Project"><Link to={`/projects/${g.projectId}`} title={g.project} className="underline">{g.project}</Link></Row>
          <Row label="Timers">{g.items.length}</Row>
        </dl>

        <button type="button" aria-expanded={!!open[g.key]} onClick={() => setOpen({ ...open, [g.key]: !open[g.key] })}
          className="flex items-center gap-2 border-t border-line pt-3 text-left text-sm font-semibold text-brand">
          <span aria-hidden="true" className="text-xs">{open[g.key] ? '▼' : <img src={PlayIcon} className='mr-2 h-5 w-5 object-contain mix-blend-multiply'/>}</span>
          {open[g.key] ? 'Hide timers' : `Show timers (${g.items.length})`}
        </button>

        {open[g.key] && (
          <ul className="space-y-2">
            {g.items.map((e) => {
              const mine = e.userId === user.id;
              return (
                <li key={e.id} className="rounded-md border border-line bg-paper/50 p-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span>
                      {new Date(e.startedAt).toLocaleDateString([], { day: 'numeric', month: 'short' })}, {clock(e.startedAt)} – {e.endedAt ? clock(e.endedAt) : e.status === 'PAUSED' ? 'paused' : 'now'}
                      {e.status !== 'STOPPED' && <span className="ml-2 rounded bg-brand-soft px-1.5 py-0.5 text-xs font-semibold text-brand-dark">{e.status === 'RUNNING' ? 'Running' : 'Paused'}</span>}
                    </span>
                    <span className="font-semibold tabular-nums">{formatCompact(e.s)}</span>
                  </div>

                  {edit?.id === e.id ? (
                    <div className="mt-2 flex gap-2">
                      <input value={edit.text} onChange={(ev) => setEdit({ ...edit, text: ev.target.value })} maxLength={500}
                        aria-label="Note" placeholder="What did you work on?" className={inputCls} />
                      <Button type="button" disabled={busy} onClick={saveNote}>Save</Button>
                      <Button type="button" variant="ghost" onClick={() => setEdit(null)}>Cancel</Button>
                    </div>
                  ) : (
                    <>
                      {e.note && <p className="mt-1 text-muted">{e.note}</p>}
                      <div className="mt-1 flex gap-3 text-xs font-semibold">
                        {mine && <button type="button" onClick={() => setEdit({ id: e.id, taskId: e.taskId, text: e.note || '' })} className="text-brand underline">{e.note ? 'Edit note' : 'Add note'}</button>}
                        {(mine || isAdmin) && <button type="button" onClick={() => remove(e)} className="text-red-700 underline">Delete</button>}
                      </div>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </article>
    );
  };

  return (
    <div className="mx-auto w-full max-w-[1360px] space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold">Timesheet</h1>
        <p className="mt-1 text-sm text-muted">Start timers and see the time tracked on each task.</p>
      </div>

      <dl className="grid grid-cols-2 gap-4 rounded-xl border border-line bg-white p-5 text-center shadow-sm md:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label}>
            <dd className={`text-2xl font-bold tabular-nums ${s.color}`}>{s.value}</dd>
            <dt className="text-sm text-muted">{s.label}</dt>
          </div>
        ))}
      </dl>

      <TimerPanel wsId={wsId} />

      <section aria-label="Filters" className="space-y-3 rounded-xl border border-line bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search timesheets"
            placeholder="Search by task, project or person…" className={`${inputCls} md:max-w-sm`} />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by task status" className={`${inputCls} md:max-w-[11rem]`}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>

          {canViewTeam && (
            <div role="group" aria-label="Whose time" className="inline-flex overflow-hidden rounded-md border border-line">
              {[['me', 'My time'], ['team', 'Team']].map(([v, label]) => (
                <button key={v} type="button" aria-pressed={scope === v} onClick={() => setScope(v)}
                  className={`px-3.5 py-2 text-sm font-semibold ${scope === v ? 'bg-brand text-white' : 'bg-white hover:bg-brand-soft'}`}>{label}</button>
              ))}
            </div>
          )}

          <label className="ml-auto flex items-center gap-2 text-sm text-muted">
            Per page
            <select value={perPage} onChange={(e) => setPerPage(+e.target.value)} aria-label="Cards per page" className={`${inputCls} w-20`}>
              {PER_PAGE.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
          <h2 className="text-sm font-bold">{rangeText}</h2>
          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" onClick={() => setWeekStart(addDays(weekStart, -7))}>← Previous</Button>
            <Button type="button" variant="ghost" disabled={thisWeek} onClick={() => setWeekStart(mondayOf(new Date()))}>This week</Button>
            <Button type="button" variant="ghost" onClick={() => setWeekStart(addDays(weekStart, 7))}>Next →</Button>
          </div>
        </div>
      </section>

      {err && <p role="alert" className="text-sm text-red-700">{err}</p>}

      {!entries ? <Spinner /> : !cards.length ? (
        <Empty title="No time tracked this week" hint="Choose a task above and press Start timer. Each task with a timer gets its own card here." />
      ) : !filtered.length ? (
        <div className="rounded-xl border border-dashed border-line bg-white px-5 py-12 text-center">
          <p className="font-bold">No matching tasks</p>
          <button type="button" onClick={clearFilters} className="mt-2 text-sm font-semibold text-brand underline">Clear filters</button>
        </div>
      ) : (
        <>
          <section aria-label="Tracked tasks" className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
            {shown.map(renderCard)}
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">
              Showing <b className="text-ink">{(current - 1) * perPage + 1}–{Math.min(current * perPage, filtered.length)}</b> of <b className="text-ink">{filtered.length}</b> tasks
            </p>
            {pages > 1 && (
              <nav aria-label="Pagination" className="flex items-center gap-2">
                <Button type="button" variant="ghost" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous</Button>
                <span className="text-sm text-muted">Page {current} of {pages}</span>
                <Button type="button" variant="ghost" disabled={current === pages} onClick={() => setPage(current + 1)}>Next</Button>
              </nav>
            )}
          </div>
        </>
      )}
    </div>
  );
}