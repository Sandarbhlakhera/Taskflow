import { useEffect, useState } from 'react';
import { api } from '../api/api';
import { STATUSES, STATUS_LABEL, PRIORITIES, PRIORITY_LABEL } from '../constants';
import { Button, LinkButton, PriorityBadge, inputCls } from './ui';

const safeUrl = (u) => (/^https?:\/\//i.test(u || '') ? u : null);

export function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center bg-ink/40 md:items-center md:p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-xl bg-white p-5 md:rounded-xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <h2 className="text-lg font-bold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="text-muted">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function EditTask({ task, members, onSaved, onCancel }) {
  const [t, setT] = useState({
    title: task.title, description: task.description || '', url: task.url || '', priority: task.priority,
    assigneeId: task.assigneeId ?? '', dueDate: task.dueDate || '',
  });
  const [error, setError] = useState('');
  const set = (k) => (e) => setT({ ...t, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault();
    try {
      await api.updateTask(task.id, {
        title: t.title, description: t.description || null, 
        url: t.url.trim() || null, priority: t.priority,
        assigneeId: t.assigneeId ? +t.assigneeId : null,  
        dueDate: t.dueDate || null,                          
      });
      onSaved();
    } catch (err) { setError(err.message); }
  };
  return (
    <form onSubmit={save} className="mb-4 space-y-3">
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <input required value={t.title} onChange={set('title')} aria-label="Title" className={inputCls} />
      <textarea value={t.description} onChange={set('description')} aria-label="Description" rows={3} placeholder="Description" className={inputCls} />
      <input type="url" value={t.url} onChange={set('url')} aria-label="Link" placeholder="Link to a file or document (https://…)" className={inputCls}/>
      <select value={t.priority} onChange={set('priority')} aria-label="Priority" className={inputCls}>
        {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
      </select>
      <select value={t.assigneeId} onChange={set('assigneeId')} aria-label="Assignee" className={inputCls}>
        <option value="">Unassigned</option>
        {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
      </select>
      <input type="date" value={t.dueDate} onChange={set('dueDate')} aria-label="Due date" className={inputCls} />
      <div className="flex gap-2"><Button>Save</Button><Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button></div>
    </form>
  );
}

export function TaskDetails({ task, members, canMove, canManage, onClose, onChange }) {
  const [comments, setComments] = useState(null);
  const [body, setBody] = useState('');
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);

  const loadComments = () =>api.comments(task.id).then(setComments).catch((e) => setError(e.message));
  useEffect(()=> {loadComments();},[task.id]);

  const post = async (e) => {
    e.preventDefault();
    if (!body.trim()) return;
    try { await api.addComment(task.id, body); setBody(''); setError(''); loadComments(); } catch (err) { setError(err.message); }
  };
  const move = async (e) => {
    try { await api.moveTask(task.id, e.target.value); setError(''); onChange(); loadComments(); } catch (err) { setError(err.message); }
  };
  const archive = async () => {
    if (!window.confirm('Archive this task? It will disappear from the board.')) return;
    try { await api.archiveTask(task.id); onChange(); onClose(); } catch (err) { setError(err.message); }
  };
  
  return (
    <Modal title={task.title} onClose={onClose}>
      {editing ? (
        <EditTask task={task} members={members} onCancel={() => setEditing(false)}
          onSaved={() => { setEditing(false); onChange(); }} />
      ) : (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-muted">
            <PriorityBadge value={task.priority} /><span>Assigned to {task.assignee}</span>{task.dueDate && <span>Due {task.dueDate}</span>}
          </div>
          <p className="mb-4 text-sm">{task.description || 'No description yet.'}</p>
          {safeUrl(task.url) && (
          <p className="mb-3 text-sm">
           <a
            href={task.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-brand underline"
            >
           Open link ↗
           </a>
          </p>
)}
          {canManage && (
            <div className="mb-4 flex gap-2">
              <Button type="button" variant="ghost" onClick={() => setEditing(true)}>Edit task</Button>
              <Button type="button" variant="ghost" onClick={archive}>Archive</Button>
              <LinkButton to={`/activity?task=${task.id}`} variant="ghost">
               View activity
              </LinkButton>
            </div>
          )}
        </>
      )}
      {error && <p role="alert" className="mb-3 text-sm text-red-700">{error}</p>}
      <label className="mb-4 block text-sm font-semibold">Status
        <select value={task.status} onChange={move} disabled={!canMove} className={`${inputCls} mt-1`}>
          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
      </label>

      <h3 className="mb-2 text-sm font-bold">Comments</h3>
      <ul className="mb-3 space-y-2">
        {(comments || []).map((c) => (
          <li key={c.id} className="rounded-md bg-paper p-2 text-sm">
            <b>{c.author}</b> <span className="text-xs text-muted">{new Date(c.createdAt).toLocaleString()}</span><p>{c.body}</p>
          </li>
        ))}
        {comments && !comments.length && <li className="text-sm text-muted">No comments yet. Start the discussion.</li>}
      </ul>
      <form onSubmit={post} className="mb-5 flex gap-2">
        <input value={body} onChange={(e) => setBody(e.target.value)} aria-label="Comment" placeholder="Write a comment. Use @Full Name to mention." className={inputCls} />
        <Button>Post</Button>
      </form>
    </Modal>
  );
}
  export function NewTask({ projectId, members, onClose, onChange }) {
  const [t, setT] = useState({ title: '', url:'', priority: 'MEDIUM', assigneeId: '', dueDate: '' });
  const [error, setError] = useState('');
  const set = (k) => (e) => setT({ ...t, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault();
    const payload = { title: t.title, priority: t.priority };
    if (t.url.trim()) payload.url = t.url.trim();  
    if (t.assigneeId) payload.assigneeId = +t.assigneeId;  
    if (t.dueDate) payload.dueDate = t.dueDate;
    try { await api.addTask(projectId, payload); onChange(); onClose(); } catch (err) { setError(err.message); }
  };
  return (
    <Modal title="New task" onClose={onClose}>
      <form onSubmit={save} className="space-y-3">
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <input required value={t.title} onChange={set('title')} aria-label="Title" placeholder="Task title" className={inputCls} />
        <input type="url" value={t.url} onChange={set('url')} aria-label="Link" placeholder="Link to a file or document (optional)" className={inputCls} />
        <select value={t.priority} onChange={set('priority')} aria-label="Priority" className={inputCls}>
          {PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
        </select>
        <select value={t.assigneeId} onChange={set('assigneeId')} aria-label="Assignee" className={inputCls}>
          <option value="">Unassigned</option>
          {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
        <input type="date" value={t.dueDate} onChange={set('dueDate')} aria-label="Due date" className={inputCls} />
        <Button type='submit' className="w-full">Create task</Button>
      </form>
    </Modal>
  );
}
