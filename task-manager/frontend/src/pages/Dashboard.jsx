import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import TaskForm from '../components/TaskForm.jsx';
import TaskCard from '../components/TaskCard.jsx';
import SkeletonCard from '../components/SkeletonCard.jsx';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const notify = useToast();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [filter, setFilter] = useState('all');

  const load = useCallback(async () => {
    setLoading(true); setLoadError('');
    try { setTasks((await api.listTasks()).tasks); }
    catch (e) { setLoadError(e.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  // Every mutation waits for the server; local state changes only after success.
  const create = async (payload) => {
    try { const { task } = await api.createTask(payload); setTasks((t) => [task, ...t]); notify('Task added', 'success'); return true; }
    catch (e) { notify(e.message); return false; }
  };
  const update = async (id, patch) => {
    try { const { task } = await api.updateTask(id, patch); setTasks((t) => t.map((x) => (x.id === id ? task : x))); return true; }
    catch (e) { notify(e.message); return false; }
  };
  const remove = async (id) => {
    try { await api.deleteTask(id); setTasks((t) => t.filter((x) => x.id !== id)); notify('Task deleted', 'success'); return true; }
    catch (e) { notify(e.message); return false; }
  };

  const shown = tasks.filter((t) => filter === 'all' || (filter === 'done' ? t.isCompleted : !t.isCompleted));
  const doneCount = tasks.filter((t) => t.isCompleted).length;

  return (
    <div className="layout">
      <header className="topbar">
        <div className="brand"><span className="logo">✓</span> TaskFlow</div>
        <div className="topbar-right">
          <span className="muted">Hi, {user.name}</span>
          <button className="btn small" onClick={logout}>Log out</button>
        </div>
      </header>
      <main className="dashboard">
        <aside><TaskForm onCreate={create} /></aside>
        <section aria-labelledby="tasks-h">
          <div className="section-head">
            <h2 id="tasks-h">Your tasks <span className="muted">({doneCount}/{tasks.length} done)</span></h2>
            <div className="tabs" role="tablist" aria-label="Filter tasks">
              {['all', 'open', 'done'].map((f) => (
                <button key={f} role="tab" aria-selected={filter === f} className={`tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>
              ))}
            </div>
          </div>
          {loadError && (
            <div className="banner" role="alert">{loadError} <button className="btn small" onClick={load}>Retry</button></div>
          )}
          <ul className="grid">
            {loading ? [1, 2, 3, 4].map((i) => <SkeletonCard key={i} />)
              : shown.map((t) => <TaskCard key={t.id} task={t} onUpdate={update} onDelete={remove} />)}
          </ul>
          {!loading && !loadError && shown.length === 0 && (
            <p className="empty">{tasks.length ? 'No tasks match this filter.' : 'No tasks yet — add your first one!'}</p>
          )}
        </section>
      </main>
    </div>
  );
}
