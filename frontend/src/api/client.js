import axios from 'axios';

const API_BASE = 'http://localhost:8000';

const client = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token automatically
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('fs_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auto-logout on 401
client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('fs_token');
      localStorage.removeItem('fs_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default client;

// ── Auth ─────────────────────────────────────────────────────────────
export const authApi = {
  register: (data) => client.post('/auth/register', data),
  login: (data) => client.post('/auth/login', data),
  me: () => client.get('/auth/me'),
};

// ── Habits ────────────────────────────────────────────────────────────
export const habitsApi = {
  getAll: (forDate) => client.get('/habits', { params: forDate ? { for_date: forDate } : {} }),
  create: (data) => client.post('/habits', data),
  update: (id, data) => client.put(`/habits/${id}`, data),
  delete: (id) => client.delete(`/habits/${id}`),
  getLogs: (id) => client.get(`/habits/${id}/logs`),
  log: (id, data) => client.post(`/habits/${id}/logs`, data),
};

// ── Tasks ─────────────────────────────────────────────────────────────
export const tasksApi = {
  getAll: (params) => client.get('/tasks', { params }),
  create: (data) => client.post('/tasks', data),
  update: (id, data) => client.put(`/tasks/${id}`, data),
  delete: (id) => client.delete(`/tasks/${id}`),
  toggle: (id, completed) => client.put(`/tasks/${id}`, { completed }),
};

// ── Analytics ─────────────────────────────────────────────────────────
export const analyticsApi = {
  dailySummary: (forDate) => client.get('/analytics/daily-summary', { params: forDate ? { for_date: forDate } : {} }),
  streaks: () => client.get('/analytics/streaks'),
  wellbeing: (days = 7) => client.get('/analytics/wellbeing', { params: { days } }),
  heatmap: (habitId) => client.get('/analytics/heatmap', { params: habitId ? { habit_id: habitId } : {} }),
};

// ── Screen Time ───────────────────────────────────────────────────────
export const screenTimeApi = {
  getAll: () => client.get('/screen-time'),
  log: (data) => client.post('/screen-time', data),
};
