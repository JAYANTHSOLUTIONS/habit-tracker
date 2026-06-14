import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { tasksApi, habitsApi } from '../api/client';
import TopBar from '../components/TopBar';
import BottomNav from '../components/BottomNav';
import toast from 'react-hot-toast';

export default function PlanTomorrowPage() {
  const navigate = useNavigate();
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const [tasks, setTasks] = useState([]);
  const [habits, setHabits] = useState([]);
  const [newTask, setNewTask] = useState({ title: '', priority: 'medium', duration_minutes: 30 });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [tRes, hRes] = await Promise.all([
        tasksApi.getAll({ due_date: tomorrowStr }),
        habitsApi.getAll(),
      ]);
      setTasks(tRes.data);
      setHabits(hRes.data);
    } catch {
      toast.error('Could not load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;
    try {
      await tasksApi.create({ ...newTask, due_date: tomorrowStr });
      setNewTask({ title: '', priority: 'medium', duration_minutes: 30 });
      toast.success('Added to tomorrow!');
      load();
    } catch {
      toast.error('Could not add task');
    }
  };

  const handleDelete = async (task) => {
    try {
      await tasksApi.delete(task.id);
      setTasks(prev => prev.filter(t => t.id !== task.id));
    } catch {
      toast.error('Delete failed');
    }
  };

  const totalMins = tasks.reduce((s, t) => s + (t.duration_minutes || 0), 0);
  const priorityColor = { high: 'var(--color-error)', medium: '#ffd77a', low: 'var(--color-tertiary)' };

  return (
    <div className="app-container">
      <TopBar title="Plan Tomorrow" rightAction={
        <button className="btn-icon" onClick={() => navigate('/')}>
          <span className="icon text-muted">close</span>
        </button>
      } />

      <main className="page-content">
        {/* Tomorrow Header */}
        <section className="glass-card glass-bloom fade-in" style={{ textAlign: 'center', padding: 'var(--sp-xl)' }}>
          <span className="icon" style={{ fontSize: 40, color: 'var(--color-secondary)', fontVariationSettings: "'FILL' 1", display: 'block', marginBottom: 'var(--sp-sm)' }}>
            wb_twilight
          </span>
          <p className="text-caption text-muted" style={{ letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>
            Preparing for
          </p>
          <h1 className="text-h2">
            {tomorrow.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </h1>
          {tasks.length > 0 && (
            <p className="text-label text-muted" style={{ marginTop: 'var(--sp-sm)' }}>
              {tasks.length} tasks · {Math.floor(totalMins / 60)}h {totalMins % 60}m planned
            </p>
          )}
        </section>

        {/* Quick-add Task */}
        <section className="fade-in" style={{ animationDelay: '0.05s' }}>
          <h3 className="text-h3" style={{ marginBottom: 'var(--sp-md)' }}>Add Task</h3>
          <div className="glass-card">
            <form onSubmit={handleAddTask} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-md)' }}>
              <div className="input-field">
                <span className="icon icon-sm text-muted">task_alt</span>
                <input
                  type="text" placeholder="What will you do tomorrow?"
                  value={newTask.title}
                  onChange={e => setNewTask(p => ({ ...p, title: e.target.value }))}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-md)' }}>
                <div className="input-field">
                  <select value={newTask.priority} onChange={e => setNewTask(p => ({ ...p, priority: e.target.value }))}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div className="input-field">
                  <span className="icon icon-sm text-muted">schedule</span>
                  <input
                    type="number" min="5" placeholder="Minutes"
                    value={newTask.duration_minutes}
                    onChange={e => setNewTask(p => ({ ...p, duration_minutes: parseInt(e.target.value) }))}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary w-full">
                <span className="icon icon-sm">add</span>
                Add to Tomorrow
              </button>
            </form>
          </div>
        </section>

        {/* Tomorrow's Habits (auto) */}
        <section className="fade-in" style={{ animationDelay: '0.1s' }}>
          <h3 className="text-h3" style={{ marginBottom: 'var(--sp-md)' }}>Your Habits</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-sm)' }}>
            {habits.map(h => {
              const accent = { primary: 'var(--color-primary)', secondary: 'var(--color-secondary)', tertiary: 'var(--color-tertiary)', error: 'var(--color-error)' }[h.color] || 'var(--color-primary)';
              return (
                <div key={h.id} className="glass-card" style={{ padding: '12px var(--sp-md)', display: 'flex', alignItems: 'center', gap: 'var(--sp-md)' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: `${accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <span className="icon" style={{ color: accent, fontSize: 18 }}>{h.icon}</span>
                  </div>
                  <div>
                    <p className="text-label" style={{ fontWeight: 600 }}>{h.name}</p>
                    <p className="text-caption text-muted">{h.target_value} {h.target_unit}</p>
                  </div>
                  <span className="chip chip-muted" style={{ marginLeft: 'auto', fontSize: 10 }}>Recurring</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Tomorrow's Tasks */}
        {tasks.length > 0 && (
          <section className="fade-in" style={{ animationDelay: '0.15s' }}>
            <h3 className="text-h3" style={{ marginBottom: 'var(--sp-md)' }}>Planned Tasks</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-sm)' }}>
              {tasks.map(t => (
                <div key={t.id} className="glass-card" style={{ padding: '12px var(--sp-md)', display: 'flex', alignItems: 'center', gap: 'var(--sp-md)' }}>
                  <div className="priority-dot" style={{ background: priorityColor[t.priority] }} />
                  <div style={{ flex: 1 }}>
                    <p className="text-label" style={{ fontWeight: 600 }}>{t.title}</p>
                    <p className="text-caption text-muted">{t.duration_minutes}m · {t.priority} priority</p>
                  </div>
                  <button className="btn-icon" style={{ width: 28, height: 28, color: 'rgba(255,180,171,0.5)' }} onClick={() => handleDelete(t)}>
                    <span className="icon icon-sm">delete</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
