/**
 * ============================================
 * NAVBAR COMPONENT - Navbar.jsx
 * ============================================
 * 
 * Top navigation bar with notification bell,
 * page title, and logout button.
 */

import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { HiOutlineBell, HiOutlineArrowRightOnRectangle, HiOutlineBars3 } from 'react-icons/hi2';
import NotificationPanel from '../notifications/NotificationPanel';

const Navbar = ({ title, onToggleSidebar }) => {
  const { user, openLogoutModal } = useAuth();
  const { unreadCount, showPanel, setShowPanel } = useNotifications();
  const navigate = useNavigate();

  const handleLogout = () => {
    openLogoutModal();
  };

  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <button className="navbar-toggle" onClick={onToggleSidebar}>
          <HiOutlineBars3 />
        </button>
        <h2 className="navbar-title">{title || 'Dashboard'}</h2>
      </div>

      <div className="navbar-right">
        {/* User Profile Quick Link */}
        <div className="navbar-profile-trigger" onClick={() => navigate('/profile')}>
          <div className="navbar-avatar-small">
            {user?.profilePic ? (
              <img src={user.profilePic} alt={user.name} />
            ) : (
              <img 
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=random&color=fff`} 
                alt={user.name} 
              />
            )}
          </div>
          <span className="navbar-user-name-small">{user?.name}</span>
        </div>

        {/* Notification Bell */}
        <button
          className="navbar-notification"
          onClick={() => setShowPanel(!showPanel)}
          id="notification-bell"
        >
          <HiOutlineBell />
          {unreadCount > 0 && (
            <span className="notification-count">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {/* Logout Button */}
        <button className="navbar-logout" onClick={handleLogout} id="logout-btn">
          <HiOutlineArrowRightOnRectangle />
          <span>Logout</span>
        </button>
      </div>

      {/* Notification Panel (dropdown) */}
      {showPanel && <NotificationPanel />}
    </nav>
  );
};

export default Navbar;
