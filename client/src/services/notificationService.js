/**
 * ============================================
 * NOTIFICATION SERVICE - notificationService.js
 * ============================================
 */

import api from './api';

const notificationService = {
  // Get my notifications
  getAll: async (page = 1) => {
    const { data } = await api.get('/notifications', { params: { page } });
    return data;
  },

  // Mark single as read
  markAsRead: async (id) => {
    const { data } = await api.put(`/notifications/${id}/read`);
    return data;
  },

  // Mark all as read
  markAllAsRead: async () => {
    const { data } = await api.put('/notifications/read-all');
    return data;
  },

  // Get unread count
  getUnreadCount: async () => {
    const { data } = await api.get('/notifications/unread-count');
    return data;
  },

  // Get analytics dashboard (Admin)
  getDashboardStats: async () => {
    const { data } = await api.get('/analytics/dashboard');
    return data;
  },

  // Get complaint trends
  getTrends: async (days = 7) => {
    const { data } = await api.get('/analytics/trends', { params: { days } });
    return data;
  },

  // Get technician performance
  getTechPerformance: async () => {
    const { data } = await api.get('/analytics/technician-performance');
    return data;
  },
};

export default notificationService;
