/**
 * ============================================
 * OUTAGE SERVICE - outageService.js
 * ============================================
 */

import api from './api';

const outageService = {
  // Get all outages (Public - for map)
  getAll: async (params = {}) => {
    const { data } = await api.get('/outages', { params });
    return data;
  },

  // Get single outage
  getById: async (id) => {
    const { data } = await api.get(`/outages/${id}`);
    return data;
  },

  // Create outage (Admin)
  create: async (outageData) => {
    const { data } = await api.post('/outages', outageData);
    return data;
  },

  // Update outage (Admin)
  update: async (id, updateData) => {
    const { data } = await api.put(`/outages/${id}`, updateData);
    return data;
  },

  // Restore outage (Admin/Technician)
  restore: async (id, notes) => {
    const { data } = await api.put(`/outages/${id}/restore`, { notes });
    return data;
  },
};

export default outageService;
