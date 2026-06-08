/**
 * ============================================
 * AUTH SERVICE - authService.js
 * ============================================
 * All API calls related to authentication
 */

import api from './api';

const authService = {
  // Register new user
  register: async (userData) => {
    const { data } = await api.post('/auth/register', userData);
    return data;
  },

  // Login user
  login: async (credentials) => {
    const { data } = await api.post('/auth/login', credentials);
    return data;
  },

  // Get user profile
  getProfile: async () => {
    const { data } = await api.get('/auth/profile');
    return data;
  },

  // Update profile
  updateProfile: async (updates) => {
    const { data } = await api.put('/auth/profile', updates);
    return data;
  },
};

export default authService;
