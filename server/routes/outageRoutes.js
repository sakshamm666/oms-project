/**
 * ============================================
 * OUTAGE ROUTES - outageRoutes.js
 * ============================================
 */

const express = require('express');
const router = express.Router();
const {
  createOutage,
  getAllOutages,
  getOutageById,
  updateOutage,
  restoreOutage,
} = require('../controllers/outageController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Public route - anyone can view outages (for map)
router.get('/', getAllOutages);

// Protected routes below
router.use(protect);

router.post('/', authorize('admin', 'superadmin'), createOutage);                        // Create outage
router.get('/:id', getOutageById);                                         // View outage
router.put('/:id', authorize('admin', 'superadmin'), updateOutage);                      // Update outage
router.put('/:id/restore', authorize('admin', 'technician', 'superadmin'), restoreOutage); // Restore

module.exports = router;
