/**
 * ============================================
 * TECHNICIAN ROUTES - technicianRoutes.js
 * ============================================
 */

const express = require('express');
const router = express.Router();
const {
  getAllTechnicians,
  getAvailableTechnicians,
  getMyTasks,
  toggleAvailability,
  updateLocation,
} = require('../controllers/technicianController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

// Admin/SuperAdmin routes
router.get('/', authorize('admin', 'superadmin'), getAllTechnicians);
router.get('/available', authorize('admin', 'superadmin'), getAvailableTechnicians);

// Technician routes
router.get('/my-tasks', authorize('technician'), getMyTasks);
router.put('/availability', authorize('technician'), toggleAvailability);
router.put('/location', authorize('technician'), updateLocation);

module.exports = router;
