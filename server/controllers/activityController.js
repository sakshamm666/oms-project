const ActivityLog = require('../models/ActivityLog');

/**
 * @desc    Get all activity logs
 * @route   GET /api/activity
 * @access  Private (Super Admin)
 */
const getActivityLogs = async (req, res, next) => {
  try {
    const logs = await ActivityLog.find()
      .populate('user', 'name email role')
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({
      success: true,
      count: logs.length,
      data: logs,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getActivityLogs,
};
