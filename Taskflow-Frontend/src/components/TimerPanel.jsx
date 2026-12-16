// import { useEffect, useState } from 'react';
// import { api } from '../api/api';
// import { useTimers } from '../context/TimerContext';
// import { formatClock, liveSeconds, useNow } from '../utils/duration';
// import { Button, inputCls } from './ui';
// import PlayIcon from '../assets/PlayIcon.webp';
// import PauseIcon from '../assets/PauseIcon.webp';
// import StopIcon from '../assets/StopIcon.webp';


// export default function TimerPanel({ wsId }) {
//   const { timers, start, pause, resume, stop } = useTimers();
//   const timer = timers[0];                         
//   const running = timer?.status === 'RUNNING';
//   const now = useNow(running);                     

//   const [projects, setProjects] = useState([]);
//   const [tasks, setTasks] = useState([]);
//   const [projectId, setProjectId] = useState('');
//   const [taskId, setTaskId] = useState('');
//   const [last, setLast] = useState(null);           
//   const [busy, setBusy] = useState(false);
//   const [error, setError] = useState('');

//   useEffect(() => { api.projects(wsId).then(setProjects).catch((e) => setError(e.message)); }, [wsId]);
//   useEffect(() => {
//     setTaskId(''); setTasks([]);
//     if (projectId) api.task(+projectId).then(setTasks).catch((e) => setError(e.message));
//   }, [projectId]);

//   const act = async (fn) => {
//     setBusy(true); setError('');
//     try { await fn(); } catch (e) { setError(e.message); }
//     setBusy(false);
//   };
//   const onStart = () => act(async () => { setLast(null); await start(+taskId); });
//   const onStop = () => act(async () => { setLast(await stop(timer.id)); });

//   const elapsed = timer ? liveSeconds(timer, now) : last ? last.seconds : 0;
//   const label = timer ? (running ? 'Time tracked' : 'Timer paused') : last ? 'Last session' : 'Ready to track';

//   return (
//     <section className="rounded-xl border border-line bg-white p-4 shadow-sm">
//       <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
//         <div className="min-w-0 flex-1">
//           <h2 className="mb-2 text-sm font-bold">Timer</h2>
//           {timer ? (
//             <p className="text-sm"><b>{timer.taskTitle}</b> <span className="text-muted">in {timer.projectName}</span></p>
//           ) : (
//             <div className="grid gap-2 sm:grid-cols-2">
//               <select value={projectId} onChange={(e) => setProjectId(e.target.value)} aria-label="Project" className={inputCls}>
//                 <option value="">{projects.length ? 'Choose a project…' : 'No projects available'}</option>
//                 {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
//               </select>
//               <select value={taskId} onChange={(e) => setTaskId(e.target.value)} disabled={!projectId} aria-label="Task" className={inputCls}>
//                 <option value="">{projectId && !tasks.length ? 'No tasks in this project' : 'Choose a task…'}</option>
//                 {tasks.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
//               </select>
//             </div>
//           )}
//         </div>

//         <div className="flex flex-wrap items-center gap-3">
//           <div className="sm:text-right">
//             <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
//             <p role="timer" className="font-mono text-3xl font-bold tabular-nums">{formatClock(elapsed)}</p>
//           </div>
//           <div className="flex flex-wrap gap-2">
//             {!timer && <Button type="button" onClick={onStart} disabled={busy || !taskId}>{busy ? 'Please wait…' : 'Start'}</Button>}
//             {running && <Button type="button" variant="ghost" onClick={() => act(() => pause(timer.id))} disabled={busy}><img src={PauseIcon} className="mr-2 h-5 w-5  object-contain mix-blend-multiply"/>Pause</Button>}
//             {timer?.status === 'PAUSED' && <Button type="button" onClick={() => act(() => resume(timer.id))} disabled={busy}><img src={PlayIcon} className="mr-2 h-5 w-5  object-contain mix-blend-multiply"/>Resume</Button>}
//             {timer && <Button type="button" variant="ghost" onClick={onStop} disabled={busy}><img src={StopIcon} className="mr-2 h-5 w-5  object-contain mix-blend-multiply"/>Stop</Button>}
//           </div>
//         </div>
//       </div>
//       {error && <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">{error}</p>}
//     </section>
//   );
// }





import { useEffect, useState } from 'react';
import { api } from '../api/api';
import { useTimers } from '../context/TimerContext';
import { formatClock, liveSeconds, useNow } from '../utils/duration';
import { Button, inputCls } from './ui';
import PlayIcon from '../assets/PlayIcon.webp';
import PauseIcon from '../assets/PauseIcon.webp';
import StopIcon from '../assets/StopIcon.webp';

const icon = 'mr-2 h-5 w-5 object-contain mix-blend-multiply';

export default function TimerPanel({ wsId }) {
  const { timers, start, pause, resume, stop } = useTimers();
  const timer = timers[0];                         
  const running = timer?.status === 'RUNNING';
  const now = useNow(running);                    

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [projectId, setProjectId] = useState('');
  const [taskId, setTaskId] = useState('');
  const [last, setLast] = useState(null);         
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { api.projects(wsId).then(setProjects).catch((e) => setError(e.message)); }, [wsId]);
  useEffect(() => {
    setTaskId(''); setTasks([]);
    if (projectId) api.task(+projectId).then(setTasks).catch((e) => setError(e.message));
  }, [projectId]);

  const act = async (fn) => {
    setBusy(true); setError('');
    try { await fn(); } catch (e) { setError(e.message); }
    setBusy(false);
  };
  const onStart = () => act(async () => { setLast(null); await start(+taskId); });
  const onStop = () => act(async () => { setLast(await stop(timer.id)); });

  const elapsed = timer ? liveSeconds(timer, now) : last ? last.seconds : 0;
  const label = timer ? (running ? 'Time tracked' : 'Timer paused') : last ? 'Last session' : 'Ready to track';

  return (
    <section className="rounded-xl border border-line bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
            <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
          </svg>
          Timer
        </h2>
        <div className="text-right">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
          <p role="timer" className="font-mono text-2xl font-bold tabular-nums">{formatClock(elapsed)}</p>
        </div>
      </div>

      {timer ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-paper p-3">
          <p className="min-w-0 text-sm"><b>{timer.taskTitle}</b> <span className="text-muted">in {timer.projectName}</span></p>
          <div className="flex flex-wrap gap-2">
            {running && <Button type="button" variant="ghost" onClick={() => act(() => pause(timer.id))} disabled={busy}><img src={PauseIcon} alt="" className={icon} />Pause</Button>}
            {timer.status === 'PAUSED' && <Button type="button" onClick={() => act(() => resume(timer.id))} disabled={busy}><img src={PlayIcon} alt="" className={icon} />Resume</Button>}
            <Button type="button" variant="ghost" onClick={onStop} disabled={busy}><img src={StopIcon} alt="" className={icon} />Stop</Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
          <select value={projectId} onChange={(e) => setProjectId(e.target.value)} aria-label="Project" className={inputCls}>
            <option value="">{projects.length ? 'Select project…' : 'No projects available'}</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <select value={taskId} onChange={(e) => setTaskId(e.target.value)} disabled={!projectId} aria-label="Task" className={inputCls}>
            <option value="">{projectId && !tasks.length ? 'No tasks in this project' : 'Select task…'}</option>
            {tasks.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
          </select>
          <Button type="button" onClick={onStart} disabled={busy || !taskId}>
            <img src={PlayIcon} alt="" className={icon} />{busy ? 'Please wait…' : 'Start timer'}
          </Button>
        </div>
      )}

      {error && <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">{error}</p>}
    </section>
  );
}