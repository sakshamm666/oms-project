/**
 * ============================================
 * COMPLAINT SERVICE - complaintService.js
 * ============================================
 */

import api from './api';

const complaintService = {
  // Create new complaint (Customer)
  create: async (complaintData) => {
    const { data } = await api.post('/complaints', complaintData);
    return data;
  },

  // Get my complaints (Customer)
  getMyComplaints: async () => {
    const { data } = await api.get('/complaints/my');
    return data;
  },

  // Get all complaints with filters (Admin)
  getAll: async (params = {}) => {
    const { data } = await api.get('/complaints', { params });
    return data;
  },

  // Get single complaint detail
  getById: async (id) => {
    const { data } = await api.get(`/complaints/${id}`);
    return data;
  },

  // Assign technician (Admin)
  assignTechnician: async (complaintId, technicianId) => {
    const { data } = await api.put(`/complaints/${complaintId}/assign`, { technicianId });
    return data;
  },

  // Update complaint status (Technician/Admin)
  updateStatus: async (complaintId, statusData) => {
    const { data } = await api.put(`/complaints/${complaintId}/status`, statusData);
    return data;
  },

  // Submit feedback (Customer)
  submitFeedback: async (complaintId, feedbackData) => {
    const { data } = await api.post(`/complaints/${complaintId}/feedback`, feedbackData);
    return data;
  },
};

export default complaintService;
