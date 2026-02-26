import axios from 'axios';

// Create axios instance with default config
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - logout user
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      // Redirect to login (will be handled by app)
      window.dispatchEvent(new CustomEvent('logout'));
    }
    return Promise.reject(error);
  }
);

/**
 * Authentication API calls
 */
export const authAPI = {
  post: (endpoint, data) => api.post(`/auth${endpoint}`, data),
  get: (endpoint) => api.get(`/auth${endpoint}`),
  register: (email, password) =>
    api.post('/auth/register', { email, password }),
  login: (email, password) => api.post('/auth/login', { email, password }),
  logout: () => api.post('/auth/logout'),
};

/**
 * Ideas API calls
 */
export const ideasAPI = {
  submit: (formData) =>
    api.post('/ideas', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getAll: () => api.get('/ideas'),
  getById: (id) => api.get(`/ideas/${id}`),
  updateStatus: (id, status, comment) =>
    api.patch(`/ideas/${id}/status`, { status, comment }),
};

/**
 * Admin API calls
 */
export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUserList: () => api.get('/admin/users'),
  getIdeaList: (status) => api.get('/admin/ideas', { params: { status } }),
};

export default api;
