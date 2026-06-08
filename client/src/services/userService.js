/**
 * ============================================
 * USER SERVICE - userService.js
 * ============================================
 * Handles user profile management API calls.
 */

import api from './api';

const userService = {
  /**
   * Get current user profile
   */
  getProfile: async () => {
    const { data } = await api.get('/users/profile');
    return data;
  },

  /**
   * Update user profile
   * Supports FormData for multipart/avatar uploads
   */
  updateProfile: async (profileData) => {
    const { data } = await api.put('/users/profile', profileData);
    return data;
  },

  /**
   * Get all users (Super Admin only)
   */
  getAllUsers: async () => {
    const { data } = await api.get('/users');
    return data;
  },

  /**
   * Create Admin account
   */
  createAdminAccount: async (adminData) => {
    const { data } = await api.post('/users/create-admin', adminData);
    return data;
  },

  /**
   * Create Technician account
   */
  createTechnicianAccount: async (techData) => {
    const { data } = await api.post('/users/create-technician', techData);
    return data;
  },

  /**
   * Delete user account
   */
  deleteUser: async (id) => {
    const { data } = await api.delete(`/users/${id}`);
    return data;
  }
};


export default userService;
