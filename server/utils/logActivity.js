const ActivityLog = require('../models/ActivityLog');

/**
 * Log a system activity
 * @param {Object} data - Activity data
 * @param {ObjectId} data.user - User ID who performed the action
 * @param {String} data.action - Action type (from ActivityLog enum)
 * @param {String} data.targetType - Type of object affected
 * @param {ObjectId} data.targetId - ID of object affected
 * @param {String} data.details - Description of the action
 * @param {Object} req - Express request object (optional, for IP/User-Agent)
 */
const logActivity = async ({ user, action, targetType, targetId, details }, req = null) => {
  try {
    await ActivityLog.create({
      user,
      action,
      targetType,
      targetId,
      details,
      ipAddress: req?.ip || '',
      userAgent: req?.get('User-Agent') || '',
    });
  } catch (err) {
    console.error('❌ Activity Log Error:', err.message);
  }
};

module.exports = logActivity;
