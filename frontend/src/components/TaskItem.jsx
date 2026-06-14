export default function TaskItem({ task, onToggle, onDelete }) {
  const priorityColor = {
    high: 'var(--color-error)',
    medium: '#ffd77a',
    low: 'var(--color-tertiary)',
  }[task.priority] || 'var(--color-outline)';

  return (
    <div
      className="glass-card"
      style={{
        padding: '14px var(--sp-md)',
        borderRadius: 'var(--r-md)',
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--sp-md)',
        opacity: task.completed ? 0.6 : 1,
        transition: 'opacity 0.2s',
      }}
    >
      {/* Checkbox */}
      <button
        onClick={() => onToggle && onToggle(task)}
        style={{
          width: 24, height: 24, flexShrink: 0,
          borderRadius: 6,
          border: `2px solid ${task.completed ? 'var(--color-primary)' : 'rgba(192,193,255,0.3)'}`,
          background: task.completed ? 'var(--color-primary)' : 'transparent',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer',
          transition: 'all 0.2s ease',
        }}
        aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
      >
        {task.completed && (
          <span className="icon" style={{ fontSize: 14, color: 'var(--color-on-primary)', fontVariationSettings: "'FILL' 1" }}>
            check
          </span>
        )}
      </button>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p
          style={{
            fontWeight: 600,
            fontSize: 'var(--fs-body)',
            color: 'var(--color-on-surface)',
            textDecoration: task.completed ? 'line-through' : 'none',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {task.title}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
          <div className="priority-dot" style={{ background: priorityColor }} />
          <span className="text-caption text-muted" style={{ textTransform: 'capitalize' }}>
            {task.priority}
          </span>
          {task.duration_minutes > 0 && (
            <>
              <span className="text-muted" style={{ fontSize: 10 }}>•</span>
              <span className="text-caption text-muted">{task.duration_minutes}m</span>
            </>
          )}
        </div>
      </div>

      {/* Delete */}
      {onDelete && (
        <button
          onClick={() => onDelete(task)}
          className="btn-icon"
          style={{ width: 32, height: 32, color: 'rgba(255,180,171,0.5)' }}
          aria-label="Delete task"
        >
          <span className="icon icon-sm">delete</span>
        </button>
      )}
    </div>
  );
}
