/**
 COMPLAINT ROUTES - complaintRoutes.js
 */

const express = require('express');
const router = express.Router();
const {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  getComplaintById,
  assignTechnician,
  updateComplaintStatus,
  submitFeedback,
} = require('../controllers/complaintController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// All complaint routes require authentication
router.use(protect);

// User routes
router.post('/', authorize('user'), createComplaint);          // Create complaint
router.get('/my', authorize('user'), getMyComplaints);         // My complaints

// Admin routes
router.get('/', authorize('admin', 'superadmin'), getAllComplaints);              // All complaints
router.put('/:id/assign', authorize('admin', 'superadmin'), assignTechnician);   // Assign technician

// Shared routes
router.get('/:id', getComplaintById);                              // View single complaint
router.put('/:id/status', authorize('admin', 'technician', 'superadmin'), updateComplaintStatus); // Update status
router.post('/:id/feedback', authorize('user'), submitFeedback); // Submit feedback

module.exports = router;
