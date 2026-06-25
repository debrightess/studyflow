import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

/* Attach JWT token from localStorage on every request */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sf_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/* Auto-logout on 401 */
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('sf_token');
      localStorage.removeItem('sf_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

/* ── Auth ── */
export const authAPI = {
  register: (data)  => api.post('/auth/register', data),
  login:    (data)  => api.post('/auth/login', data),
  me:       ()      => api.get('/auth/me'),
  update:   (data)  => api.put('/auth/profile', data),
};

/* ── Courses ── */
export const coursesAPI = {
  getAll:  ()       => api.get('/courses'),
  create:  (data)   => api.post('/courses', data),
  update:  (id, d)  => api.put(`/courses/${id}`, d),
  remove:  (id)     => api.delete(`/courses/${id}`),
};

/* ── Tasks ── */
export const tasksAPI = {
  getAll:  (params) => api.get('/tasks', { params }),
  create:  (data)   => api.post('/tasks', data),
  update:  (id, d)  => api.put(`/tasks/${id}`, d),
  remove:  (id)     => api.delete(`/tasks/${id}`),
};

/* ── Sessions ── */
export const sessionsAPI = {
  create:  (data)   => api.post('/sessions', data),
  weekly:  ()       => api.get('/sessions/weekly-stats'),
};

/* ── Analytics ── */
export const analyticsAPI = {
  summary:      ()  => api.get('/analytics/summary'),
  distribution: ()  => api.get('/analytics/course-distribution'),
};

export default api;
