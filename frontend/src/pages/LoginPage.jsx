import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.login(form);
      login(res.data.access_token, res.data.user);
      toast.success(`Welcome back, ${res.data.user.name.split(' ')[0]}! 🌊`);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-blob-1" />
      <div className="auth-blob-2" />

      <div className="auth-card scale-in" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-xl)' }}>
        {/* Brand */}
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              width: 52, height: 52, borderRadius: 16, margin: '0 auto var(--sp-md)',
              background: 'linear-gradient(135deg, var(--color-primary-container), var(--color-secondary-container))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(128, 131, 255, 0.3)',
            }}
          >
            <span className="icon icon-lg" style={{ color: 'white', fontVariationSettings: "'FILL' 1" }}>
              bubble_chart
            </span>
          </div>
          <h1 className="text-h2" style={{ marginBottom: 4 }}>Flow State</h1>
          <p className="text-body text-muted">Atmospheric Clarity for Creators</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-md)' }}>
          <div className="input-group">
            <label className="input-label" htmlFor="login-email">Email Address</label>
            <div className="input-field">
              <span className="icon icon-sm text-muted">alternate_email</span>
              <input
                id="login-email"
                type="email"
                placeholder="name@company.com"
                required
                value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              />
            </div>
          </div>

          <div className="input-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="input-label" htmlFor="login-password">Password</label>
              <a href="#" style={{ fontSize: 12, color: 'var(--color-primary)', textDecoration: 'none' }}>
                Forgot Password?
              </a>
            </div>
            <div className="input-field">
              <span className="icon icon-sm text-muted">lock</span>
              <input
                id="login-password"
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                required
                value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              />
              <button
                type="button"
                className="btn-icon"
                style={{ width: 28, height: 28 }}
                onClick={() => setShowPass(v => !v)}
              >
                <span className="icon icon-sm text-muted">{showPass ? 'visibility_off' : 'visibility'}</span>
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-full" disabled={loading} style={{ marginTop: 4 }}>
            {loading ? <span className="spinner" /> : 'Sign In'}
          </button>
        </form>

        {/* Divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--sp-md)' }}>
          <div className="divider" style={{ flex: 1 }} />
          <span className="text-caption text-muted">OR CONTINUE WITH</span>
          <div className="divider" style={{ flex: 1 }} />
        </div>

        {/* Social */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--sp-md)' }}>
          {[
            { label: 'Google', icon: 'G' },
            { label: 'Apple', icon: '⌘' },
          ].map(({ label, icon }) => (
            <button key={label} className="btn btn-glass" type="button" style={{ justifyContent: 'center', gap: 8 }}>
              <span style={{ fontWeight: 700 }}>{icon}</span>
              {label}
            </button>
          ))}
        </div>

        <p className="text-body text-muted" style={{ textAlign: 'center' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}>
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}
