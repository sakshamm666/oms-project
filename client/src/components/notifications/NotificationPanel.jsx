/**
 * ============================================
 * NOTIFICATION PANEL - NotificationPanel.jsx
 * ============================================
 * 
 * Dropdown panel showing recent notifications.
 * Appears when user clicks the bell icon.
 */

import { useNotifications } from '../../context/NotificationContext';
import { HiOutlineBolt, HiOutlineCheckCircle, HiOutlineBell, HiOutlineClipboardDocumentCheck } from 'react-icons/hi2';

const NotificationPanel = () => {
  const { notifications, markAsRead, markAllAsRead, unreadCount } = useNotifications();

  // Choose icon based on notification type
  const getIcon = (type) => {
    switch (type) {
      case 'outage_alert': return { icon: <HiOutlineBolt />, cls: 'alert' };
      case 'resolution': return { icon: <HiOutlineCheckCircle />, cls: 'success' };
      case 'assignment': return { icon: <HiOutlineClipboardDocumentCheck />, cls: 'task' };
      default: return { icon: <HiOutlineBell />, cls: 'update' };
    }
  };

  // Format time ago
  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  return (
    <div className="notification-panel">
      <div className="notification-panel-header">
        <h3 className="notification-panel-title">
          Notifications {unreadCount > 0 && `(${unreadCount})`}
        </h3>
        {unreadCount > 0 && (
          <button className="notification-panel-actions" onClick={markAllAsRead}>
            Mark all read
          </button>
        )}
      </div>

      <div className="notification-list">
        {notifications.length === 0 ? (
          <div className="empty-state" style={{ padding: '2rem' }}>
            <HiOutlineBell style={{ fontSize: '2rem', opacity: 0.3 }} />
            <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>No notifications yet</p>
          </div>
        ) : (
          notifications.slice(0, 15).map((notif) => {
            const { icon, cls } = getIcon(notif.type);
            return (
              <div
                key={notif._id}
                className={`notification-item ${!notif.isRead ? 'unread' : ''}`}
                onClick={() => !notif.isRead && markAsRead(notif._id)}
              >
                <div className={`notification-icon ${cls}`}>{icon}</div>
                <div className="notification-content">
                  <div className="notification-title">{notif.title}</div>
                  <div className="notification-message">{notif.message}</div>
                  <div className="notification-time">{timeAgo(notif.createdAt)}</div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default NotificationPanel;
