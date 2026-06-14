import { useEffect, useState } from 'react';
import { habitsApi, analyticsApi } from '../api/client';
import TopBar from '../components/TopBar';
import BottomNav from '../components/BottomNav';
import ProgressRing from '../components/ProgressRing';
import toast from 'react-hot-toast';

const COLOR_MAP = {
  primary: 'var(--color-primary)',
  secondary: 'var(--color-secondary)',
  tertiary: 'var(--color-tertiary)',
  error: 'var(--color-error)',
};

function HeatmapGrid({ data }) {
  if (!data.length) return null;
  return (
    <div className="heatmap-grid">
      {data.map((cell) => {
        const intensity = cell.max > 0 ? cell.count / cell.max : 0;
        const level = intensity === 0 ? '' : intensity < 0.25 ? 'level-1' : intensity < 0.6 ? 'level-2' : intensity < 1 ? 'level-3' : 'level-full';
        return (
          <div
            key={cell.date}
            className={`heatmap-cell ${level}`}
            title={`${cell.date}: ${cell.count}/${cell.max} habits`}
          />
        );
      })}
    </div>
  );
}

function AddHabitSheet({ onClose, onAdd }) {
  const [form, setForm] = useState({
    name: '', icon: 'star', category: 'General',
    target_value: 1, target_unit: 'times', color: 'primary',
  });

  const icons = ['star', 'self_improvement', 'water_drop', 'menu_book', 'fitness_center',
    'directions_run', 'bedtime', 'restaurant', 'code', 'music_note'];

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd(form);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--sp-lg)' }}>
          <h3 className="text-h3">New Habit</h3>
          <button className="btn-icon" onClick={onClose}><span className="icon">close</span></button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-md)' }}>
          <div className="input-group">
            <label className="input-label">Habit Name</label>
            <div className="input-field">
              <span className="icon icon-sm text-muted">edit</span>
              <input type="text" placeholder="e.g. Morning Run" required value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))} autoFocus />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Icon</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {icons.map(ic => (
                <button
                  key={ic} type="button"
                  onClick={() => setForm(p => ({ ...p, icon: ic }))}
                  style={{
                    width: 44, height: 44, borderRadius: 10,
                    border: `2px solid ${form.icon === ic ? 'var(--color-primary)' : 'rgba(255,255,255,0.08)'}`,
                    background: form.icon === ic ? 'rgba(192,193,255,0.15)' : 'rgba(255,255,255,0.04)',
                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    transition: 'all 0.15s',
                  }}
                >
                  <span className="icon icon-sm" style={{ color: form.icon === ic ? 'var(--color-primary)' : 'var(--color-on-surface-variant)' }}>
                    {ic}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-md)' }}>
            <div className="input-group">
              <label className="input-label">Category</label>
              <div className="input-field">
                <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                  {['General','Health','Mindfulness','Learning','Fitness','Sleep','Nutrition','Productivity'].map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Color</label>
              <div className="input-field">
                <select value={form.color} onChange={e => setForm(p => ({ ...p, color: e.target.value }))}>
                  <option value="primary">Indigo</option>
                  <option value="secondary">Violet</option>
                  <option value="tertiary">Teal</option>
                  <option value="error">Rose</option>
                </select>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-md)' }}>
            <div className="input-group">
              <label className="input-label">Target</label>
              <div className="input-field">
                <input type="number" min="1" value={form.target_value}
                  onChange={e => setForm(p => ({ ...p, target_value: parseFloat(e.target.value) }))} />
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Unit</label>
              <div className="input-field">
                <select value={form.target_unit} onChange={e => setForm(p => ({ ...p, target_unit: e.target.value }))}>
                  {['times','minutes','hours','liters','pages','km'].map(u => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-full" style={{ marginTop: 4 }}>
            Create Habit
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const [habits, setHabits] = useState([]);
  const [streaks, setStreaks] = useState([]);
  const [heatmap, setHeatmap] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [selectedHabit, setSelectedHabit] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [hRes, sRes, hmRes] = await Promise.all([
        habitsApi.getAll(),
        analyticsApi.streaks(),
        analyticsApi.heatmap(),
      ]);
      setHabits(hRes.data);
      setStreaks(sRes.data);
      setHeatmap(hmRes.data);
    } catch {
      toast.error('Could not load analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (data) => {
    try {
      await habitsApi.create(data);
      setShowAdd(false);
      toast.success('Habit created! 🌟');
      load();
    } catch {
      toast.error('Could not create habit');
    }
  };

  const handleDeleteHabit = async (habit) => {
    if (!confirm(`Delete "${habit.name}"? This cannot be undone.`)) return;
    try {
      await habitsApi.delete(habit.id);
      toast.success('Habit deleted');
      load();
    } catch {
      toast.error('Delete failed');
    }
  };

  const totalCompleted = streaks.reduce((s, h) => s + h.total_completions, 0);
  const bestStreak = streaks.reduce((best, h) => Math.max(best, h.longest_streak), 0);

  return (
    <div className="app-container">
      <TopBar
        title="Analytics"
        rightAction={
          <button className="btn-icon" onClick={() => setShowAdd(true)}>
            <span className="icon text-primary">add_circle</span>
          </button>
        }
      />

      <main className="page-content">
        {/* Stats Overview */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-md)' }} className="fade-in">
          <div className="glass-card" style={{ textAlign: 'center' }}>
            <span className="icon text-primary" style={{ display: 'block', marginBottom: 4 }}>local_fire_department</span>
            <p className="text-h2" style={{ color: '#ffa040' }}>{bestStreak}</p>
            <p className="text-caption text-muted">Best Streak</p>
          </div>
          <div className="glass-card" style={{ textAlign: 'center' }}>
            <span className="icon text-tertiary" style={{ display: 'block', marginBottom: 4 }}>check_circle</span>
            <p className="text-h2" style={{ color: 'var(--color-tertiary)' }}>{totalCompleted}</p>
            <p className="text-caption text-muted">Total Logs</p>
          </div>
        </div>

        {/* Heatmap */}
        <section className="fade-in" style={{ animationDelay: '0.05s' }}>
          <div className="section-header">
            <h3 className="text-h3">Activity (90 days)</h3>
          </div>
          <div className="glass-card">
            {loading ? (
              <div className="skeleton" style={{ height: 60 }} />
            ) : (
              <HeatmapGrid data={heatmap} />
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
              <span className="text-caption text-muted">Less</span>
              <div style={{ display: 'flex', gap: 4 }}>
                {['rgba(255,255,255,0.04)','rgba(192,193,255,0.2)','rgba(192,193,255,0.45)','rgba(192,193,255,0.7)','var(--color-primary)'].map((c, i) => (
                  <div key={i} style={{ width: 12, height: 12, borderRadius: 2, background: c }} />
                ))}
              </div>
              <span className="text-caption text-muted">More</span>
            </div>
          </div>
        </section>

        {/* Per-Habit Streaks */}
        <section className="fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="section-header">
            <h3 className="text-h3">Your Habits</h3>
            <span className="chip chip-muted">{habits.length}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-md)' }}>
            {loading ? (
              [0,1,2].map(i => <div key={i} className="skeleton" style={{ height: 90, borderRadius: 'var(--r-lg)' }} />)
            ) : habits.length === 0 ? (
              <div className="glass-card" style={{ textAlign: 'center', padding: 'var(--sp-xl)' }}>
                <span className="icon icon-lg text-muted" style={{ display: 'block', marginBottom: 8 }}>add_circle</span>
                <p className="text-body text-muted">Add your first habit!</p>
                <button className="btn btn-primary btn-sm" style={{ margin: 'var(--sp-md) auto 0', display: 'flex' }} onClick={() => setShowAdd(true)}>
                  Add Habit
                </button>
              </div>
            ) : (
              habits.map((habit) => {
                const streak = streaks.find(s => s.habit_id === habit.id) || {};
                const accent = COLOR_MAP[habit.color] || COLOR_MAP.primary;
                const pct = habit.today_log?.completed ? 100 : 0;
                return (
                  <div key={habit.id} className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-md)' }}>
                    <div
                      style={{
                        width: 48, height: 48, borderRadius: 14, flexShrink: 0,
                        background: `${accent}18`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      <span className="icon" style={{ color: accent }}>{habit.icon}</span>
                    </div>

                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <p className="text-label" style={{ fontWeight: 600 }}>{habit.name}</p>
                        {streak.current_streak > 0 && (
                          <span className="streak-badge" style={{ fontSize: 10 }}>🔥 {streak.current_streak}d</span>
                        )}
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                        <span className="chip chip-muted" style={{ fontSize: 10 }}>{habit.category}</span>
                        <span className="text-caption text-muted">Best: {streak.longest_streak || 0}d</span>
                        <span className="text-caption text-muted">· Total: {streak.total_completions || 0}</span>
                      </div>
                      <div style={{ height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2, overflow: 'hidden' }}>
                        <div style={{
                          width: `${pct}%`, height: '100%', borderRadius: 2,
                          background: accent, transition: 'width 0.6s ease',
                        }} />
                      </div>
                    </div>

                    <ProgressRing size={44} strokeWidth={4} progress={pct} color={accent}>
                      <span className="icon" style={{ fontSize: 14, color: accent, fontVariationSettings: pct === 100 ? "'FILL' 1" : "'FILL' 0" }}>
                        {pct === 100 ? 'check_circle' : 'radio_button_unchecked'}
                      </span>
                    </ProgressRing>

                    <button
                      className="btn-icon"
                      style={{ color: 'rgba(255,180,171,0.5)', width: 32, height: 32 }}
                      onClick={() => handleDeleteHabit(habit)}
                    >
                      <span className="icon icon-sm">delete</span>
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </main>

      {showAdd && <AddHabitSheet onClose={() => setShowAdd(false)} onAdd={handleAdd} />}

      <BottomNav />
    </div>
  );
}
