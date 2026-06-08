const express = require('express');
const router = express.Router();
const { getActivityLogs } = require('../controllers/activityController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Only Super Admins should access system logs
router.get('/', protect, authorize('superadmin'), getActivityLogs);

module.exports = router;
