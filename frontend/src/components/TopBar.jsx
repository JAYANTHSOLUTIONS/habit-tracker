import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function TopBar({ title, rightAction }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'U';

  return (
    <header className="top-bar">
      <div className="flex items-center gap-md">
        <div
          style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--color-primary-container), var(--color-secondary-container))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: 13, color: 'white',
            flexShrink: 0, cursor: 'pointer',
            border: '1px solid rgba(255,255,255,0.15)',
          }}
          onClick={() => navigate('/profile')}
        >
          {initials}
        </div>
        <span style={{ fontWeight: 600, fontSize: 20, letterSpacing: '-0.01em' }}>
          {title || 'Flow State'}
        </span>
      </div>
      <div className="flex items-center gap-sm">
        {rightAction}
      </div>
    </header>
  );
}
