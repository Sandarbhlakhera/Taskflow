import { useEffect, useState } from 'react';
import { api } from '../api/api';

const ACCEPT = '.png,.jpg,.jpeg,.gif,.webp,.pdf,.txt,.csv,.docx,.xlsx,.pptx';

export default function Attachments({ taskId, user, canUpload, canManage }) {
  const [files, setFiles] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => api.attachments(taskId).then(setFiles).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [taskId]);

  const upload = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';                                   // lets you pick the same file again later
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return setError('The file is too large. The maximum is 5 MB.');
    setBusy(true); setError('');
    try { await api.uploadAttachment(taskId, file); await load(); } catch (err) { setError(err.message); }
    setBusy(false);
  };
  const download = (a) => api.downloadAttachment(taskId, a).catch(() => setError('Could not download the file.'));
  const remove = async (a) => {
    if (!window.confirm(`Delete ${a.fileName}?`)) return;
    try { await api.deleteAttachment(taskId, a.id); setError(''); load(); } catch (err) { setError(err.message); }
  };

  return (
    <section className="mb-5">
      <h3 className="mb-2 text-sm font-bold">Attachments</h3>
      {error && <p role="alert" className="mb-2 text-sm text-red-700">{error}</p>}
      <ul className="mb-2 space-y-1">
        {(files || []).map((a) => (
          <li key={a.id} className="flex items-center justify-between gap-2 rounded-md bg-paper p-2 text-sm">
            <span className="min-w-0 truncate">{a.fileName} <span className="text-xs text-muted">by {a.uploader}</span></span>
            <span className="flex shrink-0 gap-3">
              <button onClick={() => download(a)} className="font-semibold text-brand underline">Download</button>
              {(canManage || a.uploadedBy === user.id) && <button onClick={() => remove(a)} className="font-semibold text-red-700 underline">Delete</button>}
            </span>
          </li>
        ))}
        {files && !files.length && <li className="text-sm text-muted">No files attached.</li>}
      </ul>
      {canUpload && (
        <label className="inline-block">
          <span className={`inline-block cursor-pointer rounded-md border border-line bg-white px-3.5 py-2 text-sm font-semibold hover:bg-brand-soft ${busy ? 'opacity-50' : ''}`}>
            {busy ? 'Uploading…' : 'Attach a file'}
          </span>
          <input type="file" accept={ACCEPT} onChange={upload} disabled={busy} className="sr-only" />
        </label>
      )}
      <p className="mt-1 text-xs text-muted">Images, PDF, text, CSV, Word, Excel or PowerPoint, up to 5 MB.</p>
    </section>
  );
}