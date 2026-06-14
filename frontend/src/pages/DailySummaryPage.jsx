import { useEffect, useState } from 'react';
import { analyticsApi, habitsApi } from '../api/client';
import TopBar from '../components/TopBar';
import BottomNav from '../components/BottomNav';
import ProgressRing from '../components/ProgressRing';
import toast from 'react-hot-toast';

const MOTIVATIONAL = [
  "You're building something incredible, one day at a time. 🌱",
  "Every check mark is a vote for the person you want to become. ✨",
  "Consistency is the superpower that changes everything. 💫",
  "Small wins compound into massive results. Keep going! 🚀",
  "You showed up today. That's already a victory. 🏆",
];

export default function DailySummaryPage() {
  const [summary, setSummary] = useState(null);
  const [habits, setHabits] = useState([]);
  const [streaks, setStreaks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quote] = useState(() => MOTIVATIONAL[Math.floor(Math.random() * MOTIVATIONAL.length)]);

  const load = async () => {
    setLoading(true);
    try {
      const [sRes, hRes, stRes] = await Promise.all([
        analyticsApi.dailySummary(),
        habitsApi.getAll(),
        analyticsApi.streaks(),
      ]);
      setSummary(sRes.data);
      setHabits(hRes.data);
      setStreaks(stRes.data);
    } catch {
      toast.error('Could not load summary');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const habitRate = summary?.completion_rate ?? 0;
  const taskRate = summary?.task_completion_rate ?? 0;
  const overallRate = Math.round((habitRate + taskRate) / 2);

  const grade = overallRate >= 80 ? 'Excellent' : overallRate >= 60 ? 'Good' : overallRate >= 40 ? 'Fair' : 'Keep Going';
  const gradeColor = overallRate >= 80 ? 'var(--color-tertiary)' : overallRate >= 60 ? 'var(--color-primary)' : overallRate >= 40 ? '#ffd77a' : 'var(--color-outline)';

  return (
    <div className="app-container">
      <TopBar title="Daily Summary" />

      <main className="page-content">
        {/* Date & Grade */}
        <section className="glass-card glass-bloom fade-in" style={{ textAlign: 'center' }}>
          <div
            style={{
              position: 'absolute', top: -30, right: -30, width: 120, height: 120,
              background: `${gradeColor}18`, borderRadius: '50%', filter: 'blur(40px)',
              pointerEvents: 'none',
            }}
          />
          <p className="text-caption text-muted" style={{ textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>
            {today}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', margin: 'var(--sp-md) 0' }}>
            <ProgressRing size={100} strokeWidth={8} progress={overallRate} color={gradeColor}>
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: 22, fontWeight: 700 }}>{overallRate}%</p>
              </div>
            </ProgressRing>
          </div>
          <p className="text-h3" style={{ color: gradeColor, marginBottom: 4 }}>{grade} Day!</p>
          <p className="text-body text-muted">{quote}</p>
        </section>

        {/* Stats Grid */}
        {!loading && summary && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-md)' }} className="fade-in" style={{ animationDelay: '0.05s' }}>
            <div className="glass-card" style={{ textAlign: 'center' }}>
              <span className="icon" style={{ color: 'var(--color-primary)', fontVariationSettings: "'FILL' 1", display: 'block', marginBottom: 4 }}>
                self_improvement
              </span>
              <p className="text-h3">{summary.completed_habits}/{summary.total_habits}</p>
              <p className="text-caption text-muted">Habits done</p>
            </div>
            <div className="glass-card" style={{ textAlign: 'center' }}>
              <span className="icon" style={{ color: 'var(--color-secondary)', fontVariationSettings: "'FILL' 1", display: 'block', marginBottom: 4 }}>
                task_alt
              </span>
              <p className="text-h3">{summary.completed_tasks}/{summary.total_tasks}</p>
              <p className="text-caption text-muted">Tasks done</p>
            </div>
            <div className="glass-card" style={{ textAlign: 'center' }}>
              <span className="icon" style={{ color: 'var(--color-tertiary)', fontVariationSettings: "'FILL' 1", display: 'block', marginBottom: 4 }}>
                stay_current_portrait
              </span>
              <p className="text-h3">
                {Math.floor(summary.screen_time_minutes / 60)}h {summary.screen_time_minutes % 60}m
              </p>
              <p className="text-caption text-muted">Screen time</p>
            </div>
            <div className="glass-card" style={{ textAlign: 'center' }}>
              <span className="icon" style={{ color: '#ffa040', fontVariationSettings: "'FILL' 1", display: 'block', marginBottom: 4 }}>
                local_fire_department
              </span>
              <p className="text-h3">
                {streaks.reduce((max, s) => Math.max(max, s.current_streak), 0)}
              </p>
              <p className="text-caption text-muted">Best streak</p>
            </div>
          </div>
        )}

        {/* Habit Breakdown */}
        {!loading && habits.length > 0 && (
          <section className="fade-in" style={{ animationDelay: '0.1s' }}>
            <h3 className="text-h3" style={{ marginBottom: 'var(--sp-md)' }}>Habit Breakdown</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-sm)' }}>
              {habits.map(habit => {
                const streak = streaks.find(s => s.habit_id === habit.id) || {};
                const completed = habit.today_log?.completed ?? false;
                const accent = { primary: 'var(--color-primary)', secondary: 'var(--color-secondary)', tertiary: 'var(--color-tertiary)', error: 'var(--color-error)' }[habit.color] || 'var(--color-primary)';
                return (
                  <div key={habit.id} className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-md)', padding: '12px var(--sp-md)' }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: `${accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <span className="icon" style={{ color: accent, fontSize: 18 }}>{habit.icon}</span>
                    </div>
                    <div style={{ flex: 1 }}>
                      <p className="text-label" style={{ fontWeight: 600 }}>{habit.name}</p>
                      {streak.current_streak > 0 && (
                        <span className="streak-badge" style={{ fontSize: 10 }}>🔥 {streak.current_streak} day streak</span>
                      )}
                    </div>
                    <div
                      style={{
                        width: 32, height: 32, borderRadius: '50%',
                        background: completed ? `${accent}25` : 'rgba(255,255,255,0.04)',
                        border: `2px solid ${completed ? accent : 'rgba(255,255,255,0.1)'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}
                    >
                      <span className="icon" style={{ fontSize: 16, color: completed ? accent : 'var(--color-outline)', fontVariationSettings: "'FILL' 1" }}>
                        {completed ? 'check' : 'close'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {loading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-md)' }}>
            {[0,1,2].map(i => <div key={i} className="skeleton" style={{ height: 80, borderRadius: 'var(--r-lg)' }} />)}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}
