import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/api';
import { PRIORITIES, PRIORITY_LABEL, PROJECT_STATUSES, PROJECT_STATUS_LABEL } from '../constants';
import { Button, inputCls } from './ui';
import { Modal } from './TaskModal';

export default function ProjectSettings({ project, wsId, isAdmin, onClose, onChanged }) {
  const nav = useNavigate();
  const [f, setF] = useState({
    name: project.name, description: project.description || '', status: project.status, priority: project.priority,
    startDate: project.startDate || '', deadline: project.deadline || '',
  });
  const [team, setTeam] = useState([]);
  const [candidates, setCandidates] = useState([]);   
  const [pick, setPick] = useState('');
  const [mgr, setMgr] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const loadTeam = async () => {
    const [t, ws] = await Promise.all([api.projectMembers(project.id), api.workspaceMembers(wsId)]);
    setTeam(t);
    setCandidates(ws.filter((m) => m.status === 'ACTIVE' && !t.some((x) => x.userId === m.userId)));
  };
  useEffect(() => { loadTeam().catch((e) => setMsg({ type: 'error', text: e.message })); },[]);

  const run = async (action, ok, refresh = true) => {
    setMsg({ type: '', text: '' });
    try { await action(); setMsg({ type: 'ok', text: ok }); if (refresh) { await loadTeam(); onChanged(); } return true; }
    catch (e) { setMsg({ type: 'error', text: e.message }); return false; }
  };

  const save = (e) => {
    e.preventDefault();
    run(() => api.updateProject(project.id, {
      name: f.name, description: f.description || null, status: f.status, priority: f.priority,
      startDate: f.startDate || null, deadline: f.deadline || null,
    }), 'Project saved.');
  };
  const addMember = async () => { if (pick && await run(() => api.addProjectMember(project.id, +pick), 'Member added.')) setPick(''); };
  const archive = async () => {
    if (window.confirm('Archive this project? It will be hidden from the project list.')
      && await run(() => api.archiveProject(project.id), 'Project archived.', false)) nav('/projects');
  };

  return (
    <Modal title="Project settings" onClose={onClose}>
      {msg.text && (
        <p role={msg.type === 'error' ? 'alert' : 'status'}
          className={`mb-3 rounded-md p-2 text-sm ${msg.type === 'error' ? 'bg-red-50 text-red-800' : 'bg-brand-soft text-brand-dark'}`}>{msg.text}</p>
      )}

      <form onSubmit={save} className="mb-6 space-y-3">
        <h3 className="text-sm font-bold">Details</h3>
        <input required value={f.name} onChange={set('name')} aria-label="Project name" className={inputCls} />
        <textarea value={f.description} onChange={set('description')} aria-label="Description" rows={2} placeholder="Description" className={inputCls} />
        <div className="grid grid-cols-2 gap-2">
          <select value={f.status} onChange={set('status')} aria-label="Status" className={inputCls}>
            {PROJECT_STATUSES.map((s) => <option key={s} value={s}>{PROJECT_STATUS_LABEL[s]}</option>)}
          </select>
          <select value={f.priority} onChange={set('priority')} aria-label="Priority" className={inputCls}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
          </select>
          <label className="text-xs text-muted">Start date<input type="date" value={f.startDate} onChange={set('startDate')} className={`${inputCls} mt-1`} /></label>
          <label className="text-xs text-muted">Deadline<input type="date" value={f.deadline} onChange={set('deadline')} className={`${inputCls} mt-1`} /></label>
        </div>
        <Button type='submit'>Save details</Button>
      </form>

      <section className="mb-6">
        <h3 className="mb-2 text-sm font-bold">Team</h3>
        <ul className="mb-2 space-y-1">
          {team.map((m) => (
            <li key={m.userId} className="flex items-center justify-between rounded-md bg-paper p-2 text-sm">
              <span>{m.name} <span className="text-xs text-muted">{m.role === 'MANAGER' ? 'Manager' : 'Member'}</span></span>
              {m.role !== 'MANAGER' && (
                <button onClick={() => window.confirm(`Remove ${m.name} from this project?`) && run(() => api.removeProjectMember(project.id, m.userId), `${m.name} removed.`)}
                  className="font-semibold text-red-700 underline">Remove</button>
              )}
            </li>
          ))}
        </ul>
        <div className="flex gap-2">
          <select value={pick} onChange={(e) => setPick(e.target.value)} aria-label="Add a workspace member" className={inputCls}>
            <option value="">Add a workspace member…</option>
            {candidates.map((m) => <option key={m.userId} value={m.userId}>{m.name}</option>)}
          </select>
          <Button type="button" onClick={addMember} disabled={!pick}>Add</Button>
        </div>
      </section>

      {isAdmin && (
        <section className="mb-6">
          <h3 className="mb-2 text-sm font-bold">Project manager</h3>
          <div className="flex gap-2">
            <select value={mgr} onChange={(e) => setMgr(e.target.value)} aria-label="New manager" className={inputCls}>
              <option value="">Choose a new manager…</option>
              {team.filter((m) => m.role !== 'MANAGER').map((m) => <option key={m.userId} value={m.userId}>{m.name}</option>)}
            </select>
            <Button type="button" disabled={!mgr} onClick={() => run(() => api.changeManager(project.id, +mgr), 'Manager changed.').then(() => setMgr(''))}>Change</Button>
          </div>
          <p className="mt-1 text-xs text-muted">The new manager must already be in the project team.</p>
        </section>
      )}

      <Button type="button" variant="ghost" onClick={archive} className="w-full text-red-700">Archive this project</Button>
    </Modal>
  );
}