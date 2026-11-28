import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('petcare_token');
  if (token) {
    if (config.headers?.set) {
      config.headers.set('Authorization', `Bearer ${token}`);
    } else {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  } else {
    if (config.headers?.delete) {
      config.headers.delete('Authorization');
    } else if (config.headers) {
      delete config.headers.Authorization;
    }
  }
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('petcare_token');
      localStorage.removeItem('petcare_user');
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
  updateProfile: (data) => API.put('/auth/profile', data),
  changePassword: (data) => API.put('/auth/change-password', data),
};

export const petsAPI = {
  getAll: () => API.get('/pets'),
  getById: (id) => API.get(`/pets/${id}`),
  create: (data) => API.post('/pets', data),
  update: (id, data) => API.put(`/pets/${id}`, data),
  delete: (id) => API.delete(`/pets/${id}`),
  addMedicalHistory: (id, data) => API.post(`/pets/${id}/medical-history`, data),
};

export const appointmentsAPI = {
  getAll: (params) => API.get('/appointments', { params }),
  getById: (id) => API.get(`/appointments/${id}`),
  create: (data) => API.post('/appointments', data),
  update: (id, data) => API.put(`/appointments/${id}`, data),
  cancel: (id) => API.delete(`/appointments/${id}`),
  startSession: (id) => API.post(`/appointments/${id}/start-session`),
  stopSession: (id, data) => API.post(`/appointments/${id}/stop-session`, data),
};

export const vetsAPI = {
  getAll: () => API.get('/vets'),
  getAllAdmin: () => API.get('/vets/all'),
  getById: (id) => API.get(`/vets/${id}`),
  getMyProfile: () => API.get('/vets/my-profile'),
  createProfile: (data) => API.post('/vets/profile', data),
  updateProfile: (data) => API.put('/vets/profile', data),
  getAllUsers: () => API.get('/vets/admin/users'),
  createUser: (data) => API.post('/vets/admin/users', data),
  toggleUserStatus: (id, isActive) => API.put(`/vets/admin/users/${id}/status`, { isActive }),
};

export const vaccinationsAPI = {
  getAll: (params) => API.get('/vaccinations', { params }),
  create: (data) => API.post('/vaccinations', data),
  update: (id, data) => API.put(`/vaccinations/${id}`, data),
  delete: (id) => API.delete(`/vaccinations/${id}`),
};

export const dashboardAPI = {
  getStats: () => API.get('/dashboard/stats'),
  getRecentAppointments: () => API.get('/dashboard/recent-appointments'),
  getUpcomingVaccinations: () => API.get('/dashboard/upcoming-vaccinations'),
  getAppointmentChart: () => API.get('/dashboard/appointment-chart'),
};

export default API;
