/**
 * ============================================
 * SIDEBAR COMPONENT - Sidebar.jsx
 * ============================================
 * 
 * Navigation sidebar that changes based on user role.
 * Admin sees admin links, technician sees task links, etc.
 */

import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  HiOutlineHome, HiOutlineClipboardDocumentList, HiOutlineMap,
  HiOutlineUsers, HiOutlineChartBar, HiOutlineBolt,
  HiOutlineWrench, HiOutlineBell, HiOutlineCog6Tooth,
  HiOutlineUser, HiOutlineArrowRightOnRectangle
} from 'react-icons/hi2';

const Sidebar = ({ isOpen, onClose }) => {
  const { user, openLogoutModal } = useAuth();

  // Get initials for avatar fallback
  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
  };

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay ${isOpen ? 'open' : ''}`}
        onClick={onClose}
      />

      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        {/* Logo */}
        <div className="sidebar-header">
          <span className="sidebar-logo">⚡</span>
          <span className="sidebar-brand">PowerInsights OMS</span>
        </div>

        {/* Navigation Links */}
        <nav className="sidebar-nav">
          {/* User Links */}
          {user?.role === 'user' && (
            <div className="sidebar-section">
              <div className="sidebar-section-title">Menu</div>
              <NavLink to="/dashboard" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={onClose}>
                <span className="sidebar-link-icon"><HiOutlineHome /></span>
                Dashboard
              </NavLink>
              <NavLink to="/complaints/new" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={onClose}>
                <span className="sidebar-link-icon"><HiOutlineClipboardDocumentList /></span>
                Report Issue
              </NavLink>
              <NavLink to="/my-complaints" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={onClose}>
                <span className="sidebar-link-icon"><HiOutlineClipboardDocumentList /></span>
                My Complaints
              </NavLink>
              <NavLink to="/outage-map" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={onClose}>
                <span className="sidebar-link-icon"><HiOutlineMap /></span>
                Outage Map
              </NavLink>
            </div>
          )}

          {/* Admin / SuperAdmin Links */}
          {(user?.role === 'admin' || user?.role === 'superadmin') && (
            <>
              <div className="sidebar-section">
                <div className="sidebar-section-title">Overview</div>
                <NavLink to="/admin" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={onClose}>
                  <span className="sidebar-link-icon"><HiOutlineHome /></span>
                  Dashboard
                </NavLink>
                <NavLink to="/admin/analytics" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={onClose}>
                  <span className="sidebar-link-icon"><HiOutlineChartBar /></span>
                  Analytics
                </NavLink>
              </div>
              <div className="sidebar-section">
                <div className="sidebar-section-title">Management</div>
                <NavLink to="/admin/complaints" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={onClose}>
                  <span className="sidebar-link-icon"><HiOutlineClipboardDocumentList /></span>
                  Complaints
                </NavLink>
                <NavLink to="/admin/outages" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={onClose}>
                  <span className="sidebar-link-icon"><HiOutlineBolt /></span>
                  Outages
                </NavLink>
                <NavLink to="/admin/technicians" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={onClose}>
                  <span className="sidebar-link-icon"><HiOutlineUsers /></span>
                  Technicians
                </NavLink>
                <NavLink to="/outage-map" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={onClose}>
                  <span className="sidebar-link-icon"><HiOutlineMap /></span>
                  Live Map
                </NavLink>
              </div>

              {/* Super Admin Section */}
              {user?.role === 'superadmin' && (
                <div className="sidebar-section">
                  <div className="sidebar-section-title">System Administration</div>
                  <NavLink to="/admin/manage-users" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={onClose}>
                    <span className="sidebar-link-icon"><HiOutlineUsers /></span>
                    Manage Admins
                  </NavLink>
                </div>
              )}
            </>
          )}

          {/* Technician Links */}
          {user?.role === 'technician' && (
            <div className="sidebar-section">
              <div className="sidebar-section-title">Work</div>
              <NavLink to="/technician" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={onClose}>
                <span className="sidebar-link-icon"><HiOutlineHome /></span>
                Dashboard
              </NavLink>
              <NavLink to="/technician/tasks" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={onClose}>
                <span className="sidebar-link-icon"><HiOutlineWrench /></span>
                My Tasks
              </NavLink>
              <NavLink to="/outage-map" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={onClose}>
                <span className="sidebar-link-icon"><HiOutlineMap /></span>
                Outage Map
              </NavLink>
            </div>
          )}

          {/* Account Section (Common for all roles) */}
          <div className="sidebar-section">
            <div className="sidebar-section-title">Account</div>
            <NavLink to="/profile" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={onClose}>
              <span className="sidebar-link-icon"><HiOutlineUser /></span>
              My Profile
            </NavLink>
            <button 
              className="sidebar-link logout-link" 
              onClick={() => {
                onClose();
                openLogoutModal();
              }}
              style={{ width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}
            >
              <span className="sidebar-link-icon" style={{ color: 'var(--danger)' }}>
                <HiOutlineArrowRightOnRectangle />
              </span>
              <span style={{ color: 'var(--danger)' }}>Logout</span>
            </button>
          </div>
        </nav>

        {/* User Info Footer */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">
              {user?.profilePic ? (
                <img 
                  src={user.profilePic} 
                  alt={user.name} 
                  style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} 
                />
              ) : (
                <img 
                  src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=random&color=fff`} 
                  alt={user.name} 
                  style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} 
                />
              )}
            </div>

            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name}</div>
              <div className="sidebar-user-role">{user?.role}</div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
