import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { habitsApi, tasksApi, analyticsApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import TopBar from '../components/TopBar';
import BottomNav from '../components/BottomNav';
import ProgressRing from '../components/ProgressRing';
import HabitCard from '../components/HabitCard';
import TaskItem from '../components/TaskItem';
import BarChart from '../components/BarChart';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [habits, setHabits] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState(null);
  const [wellbeing, setWellbeing] = useState([]);
  const [loading, setLoading] = useState(true);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const loadData = async () => {
    try {
      const [hRes, tRes, sRes, wRes] = await Promise.all([
        habitsApi.getAll(),
        tasksApi.getAll({ completed: false }),
        analyticsApi.dailySummary(),
        analyticsApi.wellbeing(7),
      ]);
      setHabits(hRes.data);
      setTasks(tRes.data.slice(0, 3));
      setSummary(sRes.data);
      setWellbeing(wRes.data);
    } catch {
      toast.error('Could not load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleToggleHabit = async (habit) => {
    const today = new Date().toISOString().split('T')[0];
    const completed = !(habit.today_log?.completed ?? false);
    try {
      await habitsApi.log(habit.id, { date: today, completed, value: completed ? habit.target_value : 0 });
      toast.success(completed ? `✅ ${habit.name} done!` : `${habit.name} marked incomplete`);
      loadData();
    } catch {
      toast.error('Could not update habit');
    }
  };

  const handleToggleTask = async (task) => {
    try {
      await tasksApi.toggle(task.id, !task.completed);
      loadData();
    } catch {
      toast.error('Could not update task');
    }
  };

  const completionRate = summary?.completion_rate ?? 0;
  const chartData = wellbeing.map((d, i) => ({
    label: d.day_label,
    value: d.screen_time_minutes,
    color: i === wellbeing.length - 1
      ? 'var(--color-primary)'
      : i >= wellbeing.length - 3
        ? 'rgba(192,193,255,0.5)'
        : 'rgba(255,255,255,0.08)',
  }));

  const accentBlur = (color, top, right, size = 120) => (
    <div style={{
      position: 'absolute', top, right, width: size, height: size,
      background: color, borderRadius: '50%', filter: 'blur(50px)',
      pointerEvents: 'none',
    }} />
  );

  return (
    <div className="app-container">
      <TopBar
        rightAction={
          <button
            className="btn-icon"
            onClick={() => navigate('/plan-tomorrow')}
            title="Plan Tomorrow"
          >
            <span className="icon text-primary">add_circle</span>
          </button>
        }
      />

      <main className="page-content">
        {/* Greeting */}
        <section className="fade-in">
          <p className="text-caption text-primary" style={{ letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 4 }}>
            Today's Focus
          </p>
          <h1 className="text-h2">
            {greeting()}, {user?.name?.split(' ')[0] || 'Alex'} 👋
          </h1>
        </section>

        {/* Daily Goals Card */}
        <div className="glass-card glass-bloom fade-in" style={{ animationDelay: '0.05s' }}>
          {accentBlur('rgba(192,193,255,0.15)', -40, -40)}
          {accentBlur('rgba(221,183,255,0.12)', 'auto', 'auto', 100)}
          <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h2 className="text-h3" style={{ marginBottom: 4 }}>Daily Goals</h2>
              <p className="text-label text-muted">
                {summary ? `${summary.completed_habits} of ${summary.total_habits} habits complete` : 'Loading…'}
              </p>
            </div>
            <ProgressRing
              size={80}
              strokeWidth={6}
              progress={completionRate}
              color={completionRate === 100 ? 'var(--color-tertiary)' : 'var(--color-primary)'}
            >
              <span style={{ fontSize: 13, fontWeight: 700 }}>
                {Math.round(completionRate)}%
              </span>
            </ProgressRing>
          </div>

          {/* Progress Bar */}
          <div style={{
            marginTop: 'var(--sp-md)',
            height: 6, borderRadius: 3,
            background: 'rgba(255,255,255,0.08)',
            overflow: 'hidden',
            position: 'relative', zIndex: 1,
          }}>
            <div
              style={{
                width: `${completionRate}%`,
                height: '100%',
                borderRadius: 3,
                background: 'linear-gradient(90deg, var(--color-primary), var(--color-secondary))',
                transition: 'width 1s ease',
              }}
            />
          </div>
        </div>

        {/* Habits Section */}
        <section className="fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="section-header">
            <h3 className="text-h3">Habits</h3>
            <button
              className="text-label text-primary"
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
              onClick={() => navigate('/analytics')}
            >
              View All
            </button>
          </div>

          {loading ? (
            <div style={{ display: 'flex', gap: 'var(--sp-md)' }}>
              {[0,1,2].map(i => (
                <div key={i} className="skeleton" style={{ width: 160, height: 160, flexShrink: 0, borderRadius: 'var(--r-lg)' }} />
              ))}
            </div>
          ) : habits.length === 0 ? (
            <div className="glass-card" style={{ textAlign: 'center', padding: 'var(--sp-xl)' }}>
              <span className="icon icon-lg text-muted" style={{ display: 'block', marginBottom: 8 }}>
                self_improvement
              </span>
              <p className="text-body text-muted">No habits yet. Add your first!</p>
            </div>
          ) : (
            <div
              className="no-scrollbar"
              style={{
                display: 'flex', gap: 'var(--sp-md)',
                overflowX: 'auto',
                marginLeft: 'calc(-1 * var(--sp-lg))',
                marginRight: 'calc(-1 * var(--sp-lg))',
                paddingLeft: 'var(--sp-lg)',
                paddingRight: 'var(--sp-lg)',
                paddingBottom: 4,
              }}
            >
              {habits.map(h => (
                <HabitCard key={h.id} habit={h} onToggle={handleToggleHabit} />
              ))}
            </div>
          )}
        </section>

        {/* Top Tasks */}
        <section className="fade-in" style={{ animationDelay: '0.15s' }}>
          <div className="section-header">
            <h3 className="text-h3">Top Tasks</h3>
            <button
              className="text-label text-primary"
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
              onClick={() => navigate('/tasks')}
            >
              See All
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-sm)' }}>
            {loading ? (
              [0,1].map(i => <div key={i} className="skeleton" style={{ height: 64, borderRadius: 'var(--r-md)' }} />)
            ) : tasks.length === 0 ? (
              <div className="glass-card" style={{ textAlign: 'center', padding: 'var(--sp-lg)' }}>
                <p className="text-body text-muted">All caught up! Great work.</p>
              </div>
            ) : (
              tasks.map(t => (
                <TaskItem key={t.id} task={t} onToggle={handleToggleTask} />
              ))
            )}
          </div>
        </section>

        {/* Digital Wellbeing */}
        <section className="fade-in" style={{ animationDelay: '0.2s' }}>
          <div className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--sp-md)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-sm)' }}>
                <span className="icon text-secondary">stay_current_portrait</span>
                <h3 className="text-label" style={{ fontWeight: 600 }}>Digital Wellbeing</h3>
              </div>
              <span className="text-caption text-muted">7 days</span>
            </div>

            <BarChart data={chartData} height={80} />

            <div style={{ textAlign: 'center', marginTop: 'var(--sp-md)' }}>
              <p className="text-h3">
                {wellbeing.length > 0
                  ? `${Math.floor((wellbeing[wellbeing.length - 1]?.screen_time_minutes || 0) / 60)}h ${(wellbeing[wellbeing.length - 1]?.screen_time_minutes || 0) % 60}m`
                  : '—'}
              </p>
              <p className="text-caption text-muted">Screen time today</p>
            </div>
          </div>
        </section>

        {/* Quick Navigate to Summary */}
        <section className="fade-in" style={{ animationDelay: '0.25s' }}>
          <button
            className="glass-card w-full"
            style={{
              cursor: 'pointer', border: '1px solid rgba(192,193,255,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              textAlign: 'left', color: 'inherit',
            }}
            onClick={() => navigate('/summary')}
          >
            <div>
              <p className="text-label" style={{ fontWeight: 600 }}>Daily Completion</p>
              <p className="text-caption text-muted">View today's full summary</p>
            </div>
            <span className="icon text-primary">chevron_right</span>
          </button>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
