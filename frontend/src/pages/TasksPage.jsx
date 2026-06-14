import { useEffect, useState } from 'react';
import { tasksApi } from '../api/client';
import TopBar from '../components/TopBar';
import BottomNav from '../components/BottomNav';
import TaskItem from '../components/TaskItem';
import toast from 'react-hot-toast';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function MiniCalendar({ selectedDate, onSelect }) {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - 3);

  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });

  return (
    <div style={{ display: 'flex', gap: 6, overflowX: 'auto' }} className="no-scrollbar">
      {days.map((d) => {
        const dateStr = d.toISOString().split('T')[0];
        const isSelected = dateStr === selectedDate;
        const isToday = dateStr === today.toISOString().split('T')[0];
        return (
          <button
            key={dateStr}
            onClick={() => onSelect(dateStr)}
            style={{
              flexShrink: 0, width: 52, padding: '10px 0',
              borderRadius: 'var(--r-md)', border: 'none', cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
              background: isSelected
                ? 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))'
                : isToday
                  ? 'rgba(192,193,255,0.1)'
                  : 'rgba(255,255,255,0.03)',
              color: isSelected ? 'var(--color-on-primary)' : 'var(--color-on-surface)',
              transition: 'all 0.2s',
              boxShadow: isSelected ? '0 4px 16px rgba(192,193,255,0.25)' : 'none',
            }}
          >
            <span style={{ fontSize: 10, fontWeight: 600, opacity: 0.7 }}>{DAYS[d.getDay()]}</span>
            <span style={{ fontSize: 17, fontWeight: 700 }}>{d.getDate()}</span>
          </button>
        );
      })}
    </div>
  );
}

export default function TasksPage() {
  const today = new Date().toISOString().split('T')[0];
  const [tasks, setTasks] = useState([]);
  const [selectedDate, setSelectedDate] = useState(today);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', priority: 'medium', duration_minutes: 30 });

  const loadTasks = async () => {
    setLoading(true);
    try {
      const res = await tasksApi.getAll({ due_date: selectedDate });
      setTasks(res.data);
    } catch {
      toast.error('Could not load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadTasks(); }, [selectedDate]);

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    try {
      await tasksApi.create({ ...newTask, due_date: selectedDate });
      setNewTask({ title: '', priority: 'medium', duration_minutes: 30 });
      setShowAdd(false);
      toast.success('Task added!');
      loadTasks();
    } catch {
      toast.error('Could not add task');
    }
  };

  const handleToggle = async (task) => {
    try {
      await tasksApi.toggle(task.id, !task.completed);
      loadTasks();
    } catch {
      toast.error('Update failed');
    }
  };

  const handleDelete = async (task) => {
    try {
      await tasksApi.delete(task.id);
      setTasks(prev => prev.filter(t => t.id !== task.id));
      toast.success('Task deleted');
    } catch {
      toast.error('Delete failed');
    }
  };

  const pending = tasks.filter(t => !t.completed);
  const done = tasks.filter(t => t.completed);
  const completionPct = tasks.length ? Math.round((done.length / tasks.length) * 100) : 0;

  return (
    <div className="app-container">
      <TopBar
        title="Tasks"
        rightAction={
          <button className="btn-icon" onClick={() => setShowAdd(true)}>
            <span className="icon text-primary">add_circle</span>
          </button>
        }
      />

      <main className="page-content">
        {/* Calendar Strip */}
        <section className="fade-in">
          <div className="section-header">
            <h2 className="text-h3">Schedule</h2>
            <span className="text-caption text-muted">
              {new Date(selectedDate).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </span>
          </div>
          <MiniCalendar selectedDate={selectedDate} onSelect={setSelectedDate} />
        </section>

        {/* Progress */}
        {tasks.length > 0 && (
          <div className="glass-card fade-in" style={{ animationDelay: '0.05s' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <p className="text-label" style={{ fontWeight: 600 }}>
                {done.length}/{tasks.length} Tasks Complete
              </p>
              <span className="chip chip-primary">{completionPct}%</span>
            </div>
            <div style={{ height: 6, background: 'rgba(255,255,255,0.08)', borderRadius: 3, overflow: 'hidden' }}>
              <div
                style={{
                  width: `${completionPct}%`, height: '100%', borderRadius: 3,
                  background: 'linear-gradient(90deg, var(--color-primary), var(--color-secondary))',
                  transition: 'width 0.8s ease',
                }}
              />
            </div>
          </div>
        )}

        {/* Pending Tasks */}
        {loading ? (
          [0,1,2].map(i => <div key={i} className="skeleton" style={{ height: 70, borderRadius: 'var(--r-md)' }} />)
        ) : (
          <>
            {pending.length > 0 && (
              <section className="fade-in" style={{ animationDelay: '0.1s' }}>
                <p className="text-label text-muted" style={{ marginBottom: 'var(--sp-sm)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Pending ({pending.length})
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-sm)' }}>
                  {pending.map(t => (
                    <TaskItem key={t.id} task={t} onToggle={handleToggle} onDelete={handleDelete} />
                  ))}
                </div>
              </section>
            )}

            {done.length > 0 && (
              <section className="fade-in" style={{ animationDelay: '0.15s' }}>
                <p className="text-label text-muted" style={{ marginBottom: 'var(--sp-sm)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Completed ({done.length})
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-sm)' }}>
                  {done.map(t => (
                    <TaskItem key={t.id} task={t} onToggle={handleToggle} onDelete={handleDelete} />
                  ))}
                </div>
              </section>
            )}

            {tasks.length === 0 && (
              <div className="glass-card" style={{ textAlign: 'center', padding: 'var(--sp-2xl)' }}>
                <span className="icon icon-lg text-muted" style={{ display: 'block', marginBottom: 'var(--sp-sm)' }}>checklist</span>
                <p className="text-body text-muted">No tasks for this day</p>
                <button
                  className="btn btn-primary btn-sm"
                  style={{ margin: 'var(--sp-md) auto 0', display: 'flex' }}
                  onClick={() => setShowAdd(true)}
                >
                  Add Task
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Add Task Sheet */}
      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--sp-lg)' }}>
              <h3 className="text-h3">Add Task</h3>
              <button className="btn-icon" onClick={() => setShowAdd(false)}>
                <span className="icon">close</span>
              </button>
            </div>
            <form onSubmit={handleAddTask} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-md)' }}>
              <div className="input-group">
                <label className="input-label">Task Title</label>
                <div className="input-field">
                  <span className="icon icon-sm text-muted">task_alt</span>
                  <input
                    type="text" placeholder="e.g. Morning workout"
                    value={newTask.title}
                    onChange={e => setNewTask(p => ({ ...p, title: e.target.value }))}
                    required autoFocus
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-md)' }}>
                <div className="input-group">
                  <label className="input-label">Priority</label>
                  <div className="input-field">
                    <select
                      value={newTask.priority}
                      onChange={e => setNewTask(p => ({ ...p, priority: e.target.value }))}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label">Duration (min)</label>
                  <div className="input-field">
                    <input
                      type="number" min="5" max="480"
                      value={newTask.duration_minutes}
                      onChange={e => setNewTask(p => ({ ...p, duration_minutes: parseInt(e.target.value) }))}
                    />
                  </div>
                </div>
              </div>

              <button type="submit" className="btn btn-primary w-full" style={{ marginTop: 4 }}>
                Add Task
              </button>
            </form>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
