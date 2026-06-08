/**
 * ============================================
 * NOTIFICATION HELPER - sendNotification.js
 * ============================================
 * 
 * WHY THIS FILE EXISTS:
 * Provides a single function to both:
 * 1. Save notification to database (persistence)
 * 2. Send real-time notification via Socket.IO (instant delivery)
 * 
 * This is the "hybrid approach" — combining REST + WebSocket
 * so notifications work even if user is offline when event happens.
 */

const Notification = require('../models/Notification');
const { emitToUser } = require('../config/socket');

/**
 * Create and send a notification
 * @param {Object} options
 * @param {String} options.recipient - User ID to notify
 * @param {String} options.type - Notification type
 * @param {String} options.title - Short title
 * @param {String} options.message - Detailed message
 * @param {String} [options.relatedComplaint] - Complaint ID (optional)
 * @param {String} [options.relatedOutage] - Outage ID (optional)
 */
const sendNotification = async ({
  recipient,
  type,
  title,
  message,
  relatedComplaint = null,
  relatedOutage = null,
}) => {
  try {
    // Step 1: Save to database (so user can see it later)
    const notification = await Notification.create({
      recipient,
      type,
      title,
      message,
      relatedComplaint,
      relatedOutage,
    });

    // Step 2: Send via Socket.IO (real-time delivery)
    emitToUser(recipient, 'notification', {
      _id: notification._id,
      type,
      title,
      message,
      isRead: false,
      createdAt: notification.createdAt,
      relatedComplaint,
      relatedOutage,
    });

    return notification;
  } catch (error) {
    console.error('❌ Notification Error:', error.message);
    // Don't throw — notification failure shouldn't break main flow
  }
};

module.exports = sendNotification;
