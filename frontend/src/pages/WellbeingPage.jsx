import { useEffect, useState } from 'react';
import { analyticsApi, screenTimeApi } from '../api/client';
import TopBar from '../components/TopBar';
import BottomNav from '../components/BottomNav';
import BarChart from '../components/BarChart';
import toast from 'react-hot-toast';

function StatCard({ icon, value, label, color, accent }) {
  return (
    <div className="glass-card" style={{ textAlign: 'center', borderColor: `${accent}20` }}>
      <span className="icon" style={{ color: accent, display: 'block', marginBottom: 4, fontSize: 28, fontVariationSettings: "'FILL' 1" }}>
        {icon}
      </span>
      <p className="text-h3" style={{ color: accent, marginBottom: 2 }}>{value}</p>
      <p className="text-caption text-muted">{label}</p>
    </div>
  );
}

export default function WellbeingPage() {
  const [wellbeing, setWellbeing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [logMinutes, setLogMinutes] = useState('');
  const [logging, setLogging] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await analyticsApi.wellbeing(7);
      setWellbeing(res.data);
    } catch {
      toast.error('Could not load wellbeing data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleLogScreenTime = async (e) => {
    e.preventDefault();
    const minutes = parseInt(logMinutes);
    if (!minutes || minutes < 0) return;
    setLogging(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      await screenTimeApi.log({ date: today, minutes });
      toast.success(`Logged ${Math.floor(minutes / 60)}h ${minutes % 60}m screen time`);
      setLogMinutes('');
      load();
    } catch {
      toast.error('Could not log screen time');
    } finally {
      setLogging(false);
    }
  };

  const today = wellbeing[wellbeing.length - 1];
  const avgScreenTime = wellbeing.length
    ? Math.round(wellbeing.reduce((s, d) => s + d.screen_time_minutes, 0) / wellbeing.length)
    : 0;
  const avgHabits = wellbeing.length
    ? (wellbeing.reduce((s, d) => s + d.habits_completed, 0) / wellbeing.length).toFixed(1)
    : 0;

  const screenData = wellbeing.map((d, i) => ({
    label: d.day_label,
    value: d.screen_time_minutes,
    color: i === wellbeing.length - 1
      ? 'var(--color-secondary)'
      : 'rgba(221,183,255,0.3)',
  }));

  const habitData = wellbeing.map((d, i) => ({
    label: d.day_label,
    value: d.habits_completed,
    color: i === wellbeing.length - 1
      ? 'var(--color-tertiary)'
      : 'rgba(107,216,203,0.3)',
  }));

  const todayH = Math.floor((today?.screen_time_minutes || 0) / 60);
  const todayM = (today?.screen_time_minutes || 0) % 60;

  return (
    <div className="app-container">
      <TopBar title="Wellbeing" />

      <main className="page-content">
        {/* Overview Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-md)' }} className="fade-in">
          <StatCard
            icon="stay_current_portrait"
            value={`${todayH}h ${todayM}m`}
            label="Screen time today"
            accent="var(--color-secondary)"
          />
          <StatCard
            icon="self_improvement"
            value={today?.habits_completed ?? '—'}
            label="Habits done today"
            accent="var(--color-tertiary)"
          />
        </div>

        {/* Weekly Averages */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-md)' }} className="fade-in" style={{ animationDelay: '0.05s' }}>
          <StatCard
            icon="schedule"
            value={`${Math.floor(avgScreenTime / 60)}h ${avgScreenTime % 60}m`}
            label="Avg screen / day"
            accent="var(--color-outline)"
          />
          <StatCard
            icon="trending_up"
            value={avgHabits}
            label="Avg habits / day"
            accent="var(--color-primary)"
          />
        </div>

        {/* Screen Time Chart */}
        <section className="fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="section-header">
            <h3 className="text-h3">Screen Time</h3>
            <span className="chip chip-secondary">7 days</span>
          </div>
          <div className="glass-card">
            {loading ? (
              <div className="skeleton" style={{ height: 100, borderRadius: 8 }} />
            ) : (
              <>
                <BarChart data={screenData} height={100} />
                <div style={{ textAlign: 'center', marginTop: 'var(--sp-md)' }}>
                  <p className="text-h3" style={{ color: 'var(--color-secondary)' }}>{todayH}h {todayM}m</p>
                  <p className="text-caption text-muted">Total today</p>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Habit Activity Chart */}
        <section className="fade-in" style={{ animationDelay: '0.15s' }}>
          <div className="section-header">
            <h3 className="text-h3">Habit Activity</h3>
            <span className="chip chip-tertiary">7 days</span>
          </div>
          <div className="glass-card">
            {loading ? (
              <div className="skeleton" style={{ height: 100, borderRadius: 8 }} />
            ) : (
              <BarChart data={habitData} height={100} />
            )}
          </div>
        </section>

        {/* Log Screen Time */}
        <section className="fade-in" style={{ animationDelay: '0.2s' }}>
          <div className="section-header">
            <h3 className="text-h3">Log Screen Time</h3>
          </div>
          <div className="glass-card">
            <form onSubmit={handleLogScreenTime} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-md)' }}>
              <p className="text-body text-muted">
                Track today's screen time to get wellbeing insights.
              </p>
              <div className="input-group">
                <label className="input-label">Minutes of screen time</label>
                <div className="input-field">
                  <span className="icon icon-sm text-muted">timer</span>
                  <input
                    type="number" min="0" max="1440"
                    placeholder="e.g. 135 (= 2h 15m)"
                    value={logMinutes}
                    onChange={e => setLogMinutes(e.target.value)}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-glass w-full" disabled={logging}>
                {logging ? <span className="spinner" /> : (
                  <>
                    <span className="icon icon-sm">save</span>
                    Log Screen Time
                  </>
                )}
              </button>
            </form>
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}
