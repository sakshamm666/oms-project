const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    action: {
      type: String,
      required: true,
      enum: [
        'LOGIN',
        'LOGOUT',
        'PROFILE_UPDATE',
        'PASSWORD_CHANGE',
        'USER_CREATE',
        'USER_DELETE',
        'COMPLAINT_UPDATE',
        'OUTAGE_CREATE',
        'OUTAGE_UPDATE',
        'NOTIFICATION_SEND',
      ],
    },
    targetType: {
      type: String, // 'User', 'Complaint', 'Outage', etc.
      required: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: false,
    },
    details: {
      type: String,
      default: '',
    },
    ipAddress: String,
    userAgent: String,
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('ActivityLog', activityLogSchema);
