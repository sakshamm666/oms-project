/**
 * ============================================
 * NOTIFICATION MODEL - Notification.js
 * ============================================
 * 
 * WHY THIS FILE EXISTS:
 * Stores all notifications so users can see their
 * notification history even after refreshing the page.
 * Real-time delivery happens via Socket.IO,
 * but persistence happens here in MongoDB.
 * 
 * WHAT IT DOES:
 * 1. Stores notification with type, title, message
 * 2. Links to related complaint/outage
 * 3. Tracks read/unread status
 */

const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    // Who receives this notification
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // What kind of notification
    type: {
      type: String,
      required: true,
      enum: [
        'outage_alert',      // New outage in your area
        'status_update',     // Complaint status changed
        'assignment',        // Task assigned to technician
        'resolution',        // Issue resolved
        'feedback_request',  // Please rate the service
        'system',            // General system message
      ],
    },

    title: {
      type: String,
      required: true,
    },

    message: {
      type: String,
      required: true,
    },

    // Optional: link to related data
    relatedComplaint: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
    },
    relatedOutage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Outage',
    },

    // Has the user seen this?
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Index for fast user queries
notificationSchema.index({ recipient: 1, isRead: 1 });
notificationSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
