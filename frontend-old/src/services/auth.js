import api from './api';

export const authService = {
  login: (email, password) => 
    api.post('/auth/login', { email, password }),

  register: (studentData) => 
    api.post('/auth/register', studentData),

  getCurrentUser: () => 
    api.get('/auth/me'),
};