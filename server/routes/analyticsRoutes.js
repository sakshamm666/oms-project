
 //ANALYTICS ROUTES - analyticsRoutes.js
 

const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getComplaintTrends,
  getResolutionTime,
  getTechnicianPerformance,
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);
router.use(authorize('admin', 'superadmin'));

router.get('/dashboard', getDashboardStats);
router.get('/trends', getComplaintTrends);
router.get('/resolution-time', getResolutionTime);
router.get('/technician-performance', getTechnicianPerformance);

module.exports = router;
