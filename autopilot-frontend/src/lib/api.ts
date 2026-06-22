import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  timeout: 45000,
});

// Attach JWT from localStorage automatically
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-logout on 401
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data: { tenant_name: string; email: string; password: string }) =>
    api.post('/api/v1/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/api/v1/auth/login', data),
};

// ── Policies ──────────────────────────────────────────────────────────────────
export const policiesAPI = {
  analyze: (data: { policy_text: string; metadata?: Record<string, string> }) =>
    api.post('/api/v1/policies/analyze', data),
  list: () => api.get('/api/v1/policies/analyses'),
  get: (id: string) => api.get(`/api/v1/policies/analyses/${id}`),
};

// ── Tenant ────────────────────────────────────────────────────────────────────
export const tenantAPI = {
  me: () => api.get('/api/v1/tenant/me'),
};

// ── Health ────────────────────────────────────────────────────────────────────
export const healthAPI = {
  check: () => api.get('/health'),
};
