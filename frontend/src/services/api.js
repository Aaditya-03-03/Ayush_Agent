import axios from 'axios';
import { auth } from '../config/firebase';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add Firebase ID token to requests
api.interceptors.request.use(
  async (config) => {
    // Get current Firebase user
    const user = auth.currentUser;

    if (user) {
      try {
        // Get fresh ID token (Firebase handles caching and refresh)
        const token = await user.getIdToken();
        config.headers.Authorization = `Bearer ${token}`;
      } catch (error) {
        console.error('Failed to get Firebase ID token:', error);
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle authentication errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - Firebase will handle re-authentication
      console.error('Authentication error - please login again');

      // Optionally redirect to login
      if (window.location.pathname !== '/login') {
        // Don't redirect immediately to avoid loops
        console.log('User needs to re-authenticate');
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/register/', data),
  login: (data) => api.post('/login/', data),
  googleLogin: (data) => api.post('/auth/google/', data),
  getMe: () => api.get('/me/'),
};

// Patient API
export const patientAPI = {
  list: () => api.get('/patients/'),
  create: (data) => api.post('/patients/', data),
  get: (id) => api.get(`/patients/${id}/`),
  update: (id, data) => api.put(`/patients/${id}/`, data),
  delete: (id) => api.delete(`/patients/${id}/`),
};

// Diagnosis API
export const diagnosisAPI = {
  list: () => api.get('/diagnoses/'),
  create: (data) => api.post('/diagnoses/', data),
  get: (id) => api.get(`/diagnoses/${id}/`),
  update: (id, data) => api.put(`/diagnoses/${id}/`, data),
  partialUpdate: (id, data) => api.patch(`/diagnoses/${id}/`, data),
  delete: (id) => api.delete(`/diagnoses/${id}/`),
};

// Pipeline API
export const pipelineAPI = {
  run: (data) => api.post('/run_pipeline/', data),
};

export default api;

