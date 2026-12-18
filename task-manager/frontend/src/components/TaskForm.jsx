import { useState } from 'react';

export default function TaskForm({ onCreate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!title.trim()) return setError('Title is required');
    setError('');
    setBusy(true);
    const ok = await onCreate({ title, description, dueDate: dueDate || null });
    setBusy(false);
    if (ok) { setTitle(''); setDescription(''); setDueDate(''); }
  };

  return (
    <form className="card task-form" onSubmit={submit} noValidate aria-label="Add a task">
      <h2>Add a task</h2>
      <div className="field">
        <label htmlFor="t-title">Title</label>
        <input id="t-title" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)}
          aria-invalid={!!error} aria-describedby={error ? 't-title-err' : undefined} placeholder="e.g. Submit Turnitin report" />
        {error && <p className="field-error" id="t-title-err">{error}</p>}
      </div>
      <div className="field">
        <label htmlFor="t-desc">Description</label>
        <textarea id="t-desc" rows={3} maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional details" />
      </div>
      <div className="field">
        <label htmlFor="t-due">Due date</label>
        <input id="t-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
      </div>
      <button className="btn primary block" disabled={busy}>{busy ? 'Adding…' : 'Add task'}</button>
    </form>
  );
}
