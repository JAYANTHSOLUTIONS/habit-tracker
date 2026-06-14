import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import TasksPage from './pages/TasksPage';
import AnalyticsPage from './pages/AnalyticsPage';
import WellbeingPage from './pages/WellbeingPage';
import PlanTomorrowPage from './pages/PlanTomorrowPage';
import DailySummaryPage from './pages/DailySummaryPage';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div style={{
        minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--color-surface)',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              width: 48, height: 48, borderRadius: 14, margin: '0 auto 16px',
              background: 'linear-gradient(135deg, var(--color-primary-container), var(--color-secondary-container))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              animation: 'pulse-ring 1.5s ease infinite',
            }}
          >
            <span style={{
              fontFamily: 'Material Symbols Outlined', fontSize: 28, color: 'white',
              fontVariationSettings: "'FILL' 1",
            }}>bubble_chart</span>
          </div>
          <div className="spinner" style={{ margin: '0 auto' }} />
        </div>
      </div>
    );
  }
  return user ? children : <Navigate to="/login" replace />;
}

function GuestRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return !user ? children : <Navigate to="/" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: 'var(--color-surface-container-high)',
              color: 'var(--color-on-surface)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '12px',
              fontFamily: 'Inter, sans-serif',
              fontSize: 14,
              boxShadow: '0 16px 40px rgba(0,0,0,0.4)',
            },
            success: {
              iconTheme: { primary: 'var(--color-tertiary)', secondary: 'var(--color-on-tertiary)' },
            },
            error: {
              iconTheme: { primary: 'var(--color-error)', secondary: 'var(--color-on-error)' },
            },
          }}
        />
        <Routes>
          <Route path="/login" element={<GuestRoute><LoginPage /></GuestRoute>} />
          <Route path="/register" element={<GuestRoute><RegisterPage /></GuestRoute>} />
          <Route path="/" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/tasks" element={<ProtectedRoute><TasksPage /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
          <Route path="/wellbeing" element={<ProtectedRoute><WellbeingPage /></ProtectedRoute>} />
          <Route path="/plan-tomorrow" element={<ProtectedRoute><PlanTomorrowPage /></ProtectedRoute>} />
          <Route path="/summary" element={<ProtectedRoute><DailySummaryPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
