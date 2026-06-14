import ProgressRing from './ProgressRing';

const COLOR_MAP = {
  primary: 'var(--color-primary)',
  secondary: 'var(--color-secondary)',
  tertiary: 'var(--color-tertiary)',
  error: 'var(--color-error)',
};

export default function HabitCard({ habit, onToggle }) {
  const completed = habit.today_log?.completed ?? false;
  const progress = completed ? 100 : 0;
  const accent = COLOR_MAP[habit.color] || COLOR_MAP.primary;

  return (
    <div
      className="glass-card"
      style={{
        flexShrink: 0,
        width: 160,
        padding: 'var(--sp-md)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--sp-md)',
        cursor: 'pointer',
        borderColor: completed ? `${accent}30` : undefined,
        boxShadow: completed ? `0 0 24px ${accent}18` : undefined,
      }}
      onClick={() => onToggle && onToggle(habit)}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div
          style={{
            width: 40, height: 40, borderRadius: 12,
            background: `${accent}18`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <span className="icon" style={{ color: accent, fontSize: 22 }}>{habit.icon}</span>
        </div>
        {habit.current_streak > 0 && (
          <span className="streak-badge" style={{ fontSize: 10, padding: '2px 7px' }}>
            🔥 {habit.current_streak}
          </span>
        )}
      </div>

      <div style={{ flex: 1 }}>
        <p className="text-label" style={{ fontWeight: 600, color: 'var(--color-on-surface)', marginBottom: 2 }}>
          {habit.name}
        </p>
        <p className="text-caption text-muted">
          {habit.target_value}{habit.target_unit === 'times' ? 'x' : ` ${habit.target_unit}`} target
        </p>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span
          className={`chip ${completed ? 'chip-primary' : 'chip-muted'}`}
          style={{ fontSize: 10 }}
        >
          {completed ? '✓ Done' : 'Pending'}
        </span>
        <ProgressRing size={36} strokeWidth={4} progress={progress} color={accent}>
          <span className="icon" style={{ fontSize: 13, color: accent, fontVariationSettings: "'FILL' 1" }}>
            {completed ? 'check_circle' : 'radio_button_unchecked'}
          </span>
        </ProgressRing>
      </div>
    </div>
  );
}
