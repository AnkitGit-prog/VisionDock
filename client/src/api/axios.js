import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL,
  timeout: 120000, // 120s for slow networks with multiple image uploads
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─── Request Interceptor ──────────────────────────────────────────────────────
// Attach JWT token for admin routes
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('admin_token');
    if (token && config.url?.includes('/admin')) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ─────────────────────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 — auto-logout admin
    if (error.response?.status === 401) {
      const isAdminRoute = error.config?.url?.includes('/admin');
      if (isAdminRoute && !error.config?.url?.includes('/login')) {
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_data');
        // Redirect to admin login only if we're on admin pages
        if (window.location.pathname.startsWith('/admin')) {
          window.location.href = '/admin/login';
        }
      }
    }

    // Normalize error message
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred';

    return Promise.reject({ ...error, message });
  }
);

export default api;
