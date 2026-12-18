import { useState } from 'react';

const fmt = (d) => (d ? new Date(d + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : 'No due date');
const isOverdue = (t) => t.dueDate && !t.isCompleted && t.dueDate < new Date().toISOString().slice(0, 10);

export default function TaskCard({ task, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task);
  const [busy, setBusy] = useState(false);

  const run = async (fn) => { setBusy(true); const ok = await fn(); setBusy(false); return ok; };
  const toggle = () => run(() => onUpdate(task.id, { isCompleted: !task.isCompleted }));
  const remove = () => run(() => onDelete(task.id));
  const save = async (e) => {
    e.preventDefault();
    if (!draft.title.trim()) return;
    const ok = await run(() => onUpdate(task.id, { title: draft.title, description: draft.description, dueDate: draft.dueDate || null }));
    if (ok) setEditing(false);
  };

  if (editing) {
    return (
      <li className="card task editing">
        <form onSubmit={save}>
          <div className="field"><label htmlFor={`e-title-${task.id}`}>Title</label>
            <input id={`e-title-${task.id}`} value={draft.title} maxLength={120} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></div>
          <div className="field"><label htmlFor={`e-desc-${task.id}`}>Description</label>
            <textarea id={`e-desc-${task.id}`} rows={2} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></div>
          <div className="field"><label htmlFor={`e-due-${task.id}`}>Due date</label>
            <input id={`e-due-${task.id}`} type="date" value={draft.dueDate || ''} onChange={(e) => setDraft({ ...draft, dueDate: e.target.value })} /></div>
          <div className="actions">
            <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
            <button type="button" className="btn" onClick={() => { setDraft(task); setEditing(false); }}>Cancel</button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className={`card task ${task.isCompleted ? 'done' : ''}`}>
      <div className="task-head">
        <input type="checkbox" checked={task.isCompleted} disabled={busy} onChange={toggle} aria-label={`Mark "${task.title}" as ${task.isCompleted ? 'incomplete' : 'complete'}`} />
        <h3>{task.title}</h3>
      </div>
      {task.description && <p className="task-desc">{task.description}</p>}
      <div className="task-foot">
        <span className={`badge ${isOverdue(task) ? 'overdue' : ''}`}>📅 {fmt(task.dueDate)}{isOverdue(task) ? ' · overdue' : ''}</span>
        <div className="actions">
          <button className="btn small" disabled={busy} onClick={() => { setDraft(task); setEditing(true); }}>Edit</button>
          <button className="btn small danger" disabled={busy} onClick={remove}>{busy ? '…' : 'Delete'}</button>
        </div>
      </div>
    </li>
  );
}
