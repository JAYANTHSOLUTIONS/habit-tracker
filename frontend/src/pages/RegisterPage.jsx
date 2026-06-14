import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.register(form);
      login(res.data.access_token, res.data.user);
      toast.success(`Welcome to Flow State, ${res.data.user.name.split(' ')[0]}! 🌊`);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Registration failed. Try again.');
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
              background: 'linear-gradient(135deg, var(--color-secondary-container), var(--color-tertiary-container))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(107, 0, 190, 0.35)',
            }}
          >
            <span className="icon icon-lg" style={{ color: 'white', fontVariationSettings: "'FILL' 1" }}>
              auto_awesome
            </span>
          </div>
          <h1 className="text-h2" style={{ marginBottom: 4 }}>Create Account</h1>
          <p className="text-body text-muted">Start your journey to a better you</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sp-md)' }}>
          <div className="input-group">
            <label className="input-label" htmlFor="reg-name">Full Name</label>
            <div className="input-field">
              <span className="icon icon-sm text-muted">person</span>
              <input
                id="reg-name"
                type="text"
                placeholder="Alex Johnson"
                required
                value={form.name}
                onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="reg-email">Email Address</label>
            <div className="input-field">
              <span className="icon icon-sm text-muted">alternate_email</span>
              <input
                id="reg-email"
                type="email"
                placeholder="name@company.com"
                required
                value={form.email}
                onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label" htmlFor="reg-password">Password</label>
            <div className="input-field">
              <span className="icon icon-sm text-muted">lock</span>
              <input
                id="reg-password"
                type={showPass ? 'text' : 'password'}
                placeholder="Min. 6 characters"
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
            {loading ? <span className="spinner" /> : 'Create Account'}
          </button>
        </form>

        <p className="text-body text-muted" style={{ textAlign: 'center' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: 600, textDecoration: 'none' }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
