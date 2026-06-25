import { useState, useEffect, useMemo } from 'react';
import { Plus, Check, Trash2, X, Loader, SlidersHorizontal } from 'lucide-react';
import { tasksAPI, coursesAPI } from '../api/axios';

/* ── helpers ── */
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}) : '—';

function Badge({ type, children }) {
  return <span className={`badge badge-${type}`}>{children}</span>;
}

/* ── Add Task Modal ── */
function TaskModal({ courses, onSave, onClose, saving }) {
  const [form, setForm] = useState({
    title: '', description: '', course: '', dueDate: '', priority: 'medium', estimatedHours: 1, status: 'pending',
  });
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">New task</div>
          <button className="modal-close" onClick={onClose}><X size={15} /></button>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); onSave(form); }}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Task title *</label>
              <input className="form-input" placeholder="e.g. Assignment 3: Binary Trees" value={form.title} onChange={set('title')} required autoFocus />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Course *</label>
                <select className="form-select" value={form.course} onChange={set('course')} required>
                  <option value="">Select course…</option>
                  {courses.map((c) => <option key={c._id} value={c._id}>{c.code} – {c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Due date *</label>
                <input className="form-input" type="date" value={form.dueDate} onChange={set('dueDate')} required />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select className="form-select" value={form.priority} onChange={set('priority')}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Estimated hours</label>
                <input className="form-input" type="number" min={0.5} step={0.5} value={form.estimatedHours}
                  onChange={(e) => setForm((f) => ({ ...f, estimatedHours: +e.target.value }))} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" placeholder="Any notes about this task…" value={form.description} onChange={set('description')} />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <><Loader size={14} style={{ animation: 'spin 0.7s linear infinite' }} /> Saving…</> : 'Add task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Status Select Pill ── */
function StatusPill({ value, onChange }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        background: 'var(--bg-1)', border: '1px solid var(--border)',
        color: 'var(--t2)', borderRadius: 'var(--r-xs)',
        padding: '3px 8px', fontSize: 11, cursor: 'pointer',
        appearance: 'none', fontFamily: 'inherit',
      }}
      aria-label="Change task status"
    >
      <option value="pending">Pending</option>
      <option value="in-progress">In progress</option>
      <option value="completed">Completed</option>
    </select>
  );
}

/* ── Main Page ── */
export default function Tasks() {
  const [tasks,   setTasks]   = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal,   setModal]   = useState(false);
  const [saving,  setSaving]  = useState(false);
  const [filter,  setFilter]  = useState('all');    // all | pending | in-progress | completed
  const [sortBy,  setSortBy]  = useState('dueDate');
  const [search,  setSearch]  = useState('');

  useEffect(() => {
    Promise.all([tasksAPI.getAll(), coursesAPI.getAll()])
      .then(([t, c]) => { setTasks(t.data); setCourses(c.data); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  /* Filtered + sorted tasks */
  const visible = useMemo(() => {
    let list = [...tasks];
    if (filter !== 'all')  list = list.filter((t) => t.status === filter);
    if (search.trim())     list = list.filter((t) => t.title.toLowerCase().includes(search.toLowerCase()));
    list.sort((a, b) => {
      if (sortBy === 'dueDate')  return new Date(a.dueDate) - new Date(b.dueDate);
      if (sortBy === 'priority') { const p={high:0,medium:1,low:2}; return p[a.priority]-p[b.priority]; }
      return a.title.localeCompare(b.title);
    });
    return list;
  }, [tasks, filter, sortBy, search]);

  const counts = useMemo(() => ({
    all:       tasks.length,
    pending:   tasks.filter(t => t.status === 'pending').length,
    'in-progress': tasks.filter(t => t.status === 'in-progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
  }), [tasks]);

  /* Toggle completed / pending */
  const toggleDone = async (task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    await tasksAPI.update(task._id, { status: newStatus });
    setTasks((ts) => ts.map((t) => (t._id === task._id ? { ...t, status: newStatus } : t)));
  };

  /* Change status from select */
  const changeStatus = async (id, status) => {
    await tasksAPI.update(id, { status });
    setTasks((ts) => ts.map((t) => (t._id === id ? { ...t, status } : t)));
  };

  /* Delete */
  const deleteTask = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    await tasksAPI.remove(id);
    setTasks((ts) => ts.filter((t) => t._id !== id));
  };

  /* Add */
  const addTask = async (form) => {
    setSaving(true);
    try {
      const { data } = await tasksAPI.create(form);
      setTasks((ts) => [data, ...ts]);
      setModal(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create task');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading-center"><div className="spinner" /></div>;

  const pending = counts.pending + counts['in-progress'];

  return (
    <div className="page-content">
      <div className="section-header">
        <div>
          <div className="section-title">Tasks & assignments</div>
          <div className="section-subtitle">{pending} pending · {counts.completed} completed</div>
        </div>
        <button className="btn btn-primary" onClick={() => setModal(true)}>
          <Plus size={16} /> Add task
        </button>
      </div>

      {/* ── Controls ── */}
      <div className="flex-between mb-20 gap-12" style={{ flexWrap: 'wrap' }}>
        <div className="filter-bar">
          {[
            ['all','All'],['pending','Pending'],['in-progress','In progress'],['completed','Completed'],
          ].map(([k, label]) => (
            <button
              key={k} onClick={() => setFilter(k)}
              className={`filter-btn${filter === k ? ' active' : ''}`}
            >
              {label}
              <span style={{
                marginLeft: 5, fontSize: 11, fontWeight: 700,
                background: filter === k ? 'rgba(99,102,241,0.25)' : 'var(--bg-3)',
                padding: '1px 6px', borderRadius: 'var(--r-full)',
                color: filter === k ? 'var(--primary)' : 'var(--t3)',
              }}>
                {counts[k]}
              </span>
            </button>
          ))}
        </div>

        <div className="flex gap-8">
          <input
            className="form-input"
            style={{ width: 200, padding: '6px 12px', fontSize: 12 }}
            placeholder="Search tasks…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="form-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{ width: 140, padding: '6px 12px', fontSize: 12 }}
          >
            <option value="dueDate">Sort: Due date</option>
            <option value="priority">Sort: Priority</option>
            <option value="title">Sort: Title A–Z</option>
          </select>
        </div>
      </div>

      {/* ── Task List ── */}
      {visible.length === 0 ? (
        <div className="card empty-state">
          <Check size={40} className="empty-state-icon" />
          <div className="empty-state-title">No tasks found</div>
          <div className="empty-state-sub">
            {filter !== 'all' ? 'Try a different filter.' : 'Add your first task to get started.'}
          </div>
        </div>
      ) : (
        <div className="flex-col gap-10">
          {visible.map((task) => {
            const done = task.status === 'completed';
            const cc   = task.course?.color || 'var(--primary)';
            const due  = fmtDate(task.dueDate);
            const overdue = !done && task.dueDate && new Date(task.dueDate) < new Date();

            return (
              <div
                key={task._id}
                className={`task-item${done ? ' done' : ''}`}
                style={{ borderLeftColor: cc }}
              >
                {/* Checkbox */}
                <button
                  className="task-checkbox"
                  style={{
                    borderColor: done ? 'var(--green)' : cc,
                    background: done ? 'var(--green)' : 'transparent',
                  }}
                  onClick={() => toggleDone(task)}
                  aria-label={done ? 'Mark incomplete' : 'Mark complete'}
                >
                  {done && <Check size={11} color="#fff" strokeWidth={3} />}
                </button>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className={`task-title${done ? ' strike' : ''}`}>{task.title}</div>
                  <div className="task-meta">
                    <span style={{ color: cc, fontWeight: 700, fontSize: 11 }}>
                      {task.course?.code}
                    </span>
                    <span className="task-meta-dot" />
                    <span style={{ color: overdue ? 'var(--red)' : undefined }}>
                      {overdue ? '⚠ ' : ''}Due {due}
                    </span>
                    <span className="task-meta-dot" />
                    <span>{task.estimatedHours}h estimated</span>
                    {task.description && (
                      <>
                        <span className="task-meta-dot" />
                        <span className="truncate" style={{ maxWidth: 200 }}>{task.description}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="task-actions">
                  <Badge type={task.priority}>{task.priority}</Badge>
                  <StatusPill value={task.status} onChange={(s) => changeStatus(task._id, s)} />
                  <button
                    className="btn btn-ghost btn-icon"
                    onClick={() => deleteTask(task._id)}
                    aria-label="Delete task"
                    style={{ color: 'var(--t3)' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modal && (
        <TaskModal courses={courses} onSave={addTask} onClose={() => setModal(false)} saving={saving} />
      )}
    </div>
  );
}
