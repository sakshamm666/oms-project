/**
 * ============================================
 * TECHNICIAN SERVICE - technicianService.js
 * ============================================
 */

import api from './api';

const technicianService = {
  // Get all technicians (Admin)
  getAll: async () => {
    const { data } = await api.get('/technicians');
    return data;
  },

  // Get available technicians (Admin)
  getAvailable: async (specialization) => {
    const params = specialization ? { specialization } : {};
    const { data } = await api.get('/technicians/available', { params });
    return data;
  },

  // Get my tasks (Technician)
  getMyTasks: async (status) => {
    const params = status ? { status } : {};
    const { data } = await api.get('/technicians/my-tasks', { params });
    return data;
  },

  // Toggle availability (Technician)
  toggleAvailability: async () => {
    const { data } = await api.put('/technicians/availability');
    return data;
  },
};

export default technicianService;
