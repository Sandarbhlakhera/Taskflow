import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { api } from '../api/api';
import { PROJECT_STATUS_LABEL } from '../constants';
import { Button, Empty, ErrorMsg, Spinner } from '../components/ui';

export default function ArchivedProjects() {
  const { wsId, wsRole } = useOutletContext();
  const [list, setList] = useState(null);
  const [err, setErr] = useState('');
  const [notice, setNotice] = useState({ type: '', text: '', id: null });
  const [busyId, setBusyId] = useState(null);

  const load = () => { setErr(''); api.getArchiveProject(wsId).then(setList).catch((e) => setErr(e.message)); };
  useEffect(() => { if (wsRole === 'ADMIN') { setList(null); load(); } }, [wsId, wsRole]);

  const restore = async (p) => {
    setBusyId(p.id);
    setNotice({ type: '', text: '', id: null });
    try {
      await api.unarchiveProject(p.id);
      setNotice({ type: 'ok', text: `${p.name} was restored.`, id: p.id });
      load();
    } catch (e) {
      setNotice({ type: 'error', text: e.message, id: null });
    }
    setBusyId(null);
  };

      if (wsRole !== 'ADMIN') {
    return <Empty title="Admins only" hint="Only workspace admins can see and restore archived projects." />;
  }
  if (err) return <ErrorMsg message={err} onRetry={load} />;
  if (!list) return <Spinner />;

  return (
    <div className="space-y-4">
      <div>
        <Link to="/projects" className="text-sm text-brand underline">Back to projects</Link>
        <h1 className="text-2xl font-extrabold">Archived projects</h1>
      </div>

      {notice.text && (
        <p role={notice.type === 'error' ? 'alert' : 'status'}
          className={`rounded-md p-2 text-sm ${notice.type === 'error' ? 'bg-red-50 text-red-800' : 'bg-brand-soft text-brand-dark'}`}>
          {notice.text}{' '}
          {notice.id && <Link to={`/projects/${notice.id}`} className="font-semibold underline">Open project</Link>}
        </p>
      )}

      {!list.length && <Empty title="No archived projects" hint="Projects you archive will appear here, and you can restore them." />}

      <div className="space-y-2">
        {list.map((p) => (
          <div key={p.id} className="grid gap-2 rounded-lg border border-line bg-white p-4 md:grid-cols-[2fr_1fr_1fr_1fr_auto] md:items-center">
            <div><p className="font-bold">{p.name}</p><p className="text-sm text-muted">Manager: {p.manager || 'None'}</p></div>
            <span className="text-sm">{PROJECT_STATUS_LABEL[p.status]}</span>
            <span className="text-sm">{p.deadline ? `Due ${p.deadline}` : 'No deadline'}</span>
            <span className="text-sm text-muted">{p.percent}% completed</span>
            <Button onClick={() => restore(p)} disabled={busyId === p.id}>{busyId === p.id ? 'Restoring…' : 'Restore'}</Button>
          </div>
        ))}
      </div>
    </div>
  );
}