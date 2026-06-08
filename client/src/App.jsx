/**
 * ============================================
 * APP.JSX - Main Application Component
 * ============================================
 * 
 * WHY THIS FILE EXISTS:
 * This is the root component of your React app.
 * It sets up:
 * 1. React Router (all page routes)
 * 2. Context Providers (Auth, Socket, Notifications)
 * 3. Layout (Sidebar + Navbar + Content)
 * 4. Protected routes based on user roles
 */

import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { Toaster } from 'react-hot-toast';

// Context Providers
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import { NotificationProvider } from './context/NotificationContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';

// Common Components
import Sidebar from './components/common/Sidebar';
import Navbar from './components/common/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';
import LogoutModal from './components/common/LogoutModal';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ThemeToggle from './components/common/ThemeToggle';

// Customer Pages
import CustomerDashboard from './pages/customer/CustomerDashboard';
import MyComplaints from './pages/customer/MyComplaints';
import ComplaintForm from './pages/customer/ComplaintForm';
import ComplaintDetail from './pages/customer/ComplaintDetail';
import OutageMapPage from './pages/customer/OutageMapPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageComplaints from './pages/admin/ManageComplaints';
import ManageOutages from './pages/admin/ManageOutages';
import ManageTechnicians from './pages/admin/ManageTechnicians';
import ManageUsers from './pages/admin/ManageUsers';
import ActivityLogsPage from './pages/admin/ActivityLogsPage';

// Technician Pages
import TechDashboard from './pages/technician/TechDashboard';
import MyTasks from './pages/technician/MyTasks';

// Common Pages
import ProfilePage from './pages/common/ProfilePage';

// Styles
import './styles/global.css';
import './styles/dashboard.css';
import './styles/complaints.css';
import './styles/map.css';
import './styles/auth.css'; // Ensure auth styles (avatar upload) are shared

/**
 * AppLayout Component
 * Renders Sidebar + Navbar + Main content
 * Only shown when user is authenticated
 */
const AppLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();
  const location = useLocation();

  // Determine page title from route
  const getPageTitle = () => {
    const path = location.pathname;
    if (path.includes('/profile')) return 'My Profile';
    if (path.includes('/admin/analytics')) return 'Analytics';
    if (path.includes('/admin/complaints')) return 'Manage Complaints';
    if (path.includes('/admin/outages')) return 'Manage Outages';
    if (path.includes('/admin/technicians')) return 'Technicians';
    if (path.includes('/admin')) return 'Admin Dashboard';
    if (path.includes('/technician/tasks')) return 'My Tasks';
    if (path.includes('/technician')) return 'Technician Dashboard';
    if (path.includes('/complaints/new')) return 'Report Issue';
    if (path.includes('/my-complaints')) return 'My Complaints';
    if (path.includes('/complaints/')) return 'Complaint Details';
    if (path.includes('/outage-map')) return 'Live Outage Map';
    if (path.includes('/dashboard')) return 'Dashboard';
    return 'PowerInsights OMS';
  };

  return (
    <div className="app-layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-content">
        <Navbar title={getPageTitle()} onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
        {children}
      </div>
    </div>
  );
};

/**
 * AppRoutes Component
 * All routes defined here, wrapped with protection
 */
const AppRoutes = () => {
  const { user, isAuthenticated } = useAuth();

  // Redirect root to appropriate dashboard
  const getDefaultRedirect = () => {
    if (!isAuthenticated) return '/login';
    switch (user?.role) {
      case 'superadmin': return '/admin';
      case 'admin': return '/admin';
      case 'technician': return '/technician';
      default: return '/dashboard';
    }
  };

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={isAuthenticated ? <Navigate to={getDefaultRedirect()} /> : <LoginPage />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to={getDefaultRedirect()} /> : <RegisterPage />} />
      <Route path="/forgot-password" element={isAuthenticated ? <Navigate to={getDefaultRedirect()} /> : <ForgotPasswordPage />} />

      {/* Customer Routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute allowedRoles={['user']}>
          <AppLayout><CustomerDashboard /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/my-complaints" element={
        <ProtectedRoute allowedRoles={['user']}>
          <AppLayout><MyComplaints /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/complaints/new" element={
        <ProtectedRoute allowedRoles={['user']}>
          <AppLayout><ComplaintForm /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Shared: Complaint Detail (all roles can view) */}
      <Route path="/complaints/:id" element={
        <ProtectedRoute allowedRoles={['user', 'admin', 'technician', 'superadmin']}>
          <AppLayout><ComplaintDetail /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Shared: Outage Map (all roles) */}
      <Route path="/outage-map" element={
        <ProtectedRoute allowedRoles={['user', 'admin', 'technician', 'superadmin']}>
          <AppLayout><OutageMapPage /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Shared: Profile (all roles) */}
      <Route path="/profile" element={
        <ProtectedRoute allowedRoles={['user', 'admin', 'technician', 'superadmin']}>
          <AppLayout><ProfilePage /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Admin Routes */}
      <Route path="/admin" element={
        <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
          <AppLayout><AdminDashboard /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin/complaints" element={
        <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
          <AppLayout><ManageComplaints /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin/outages" element={
        <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
          <AppLayout><ManageOutages /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin/technicians" element={
        <ProtectedRoute allowedRoles={['admin', 'superadmin']}>
          <AppLayout><ManageTechnicians /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin/manage-users" element={
        <ProtectedRoute allowedRoles={['superadmin']}>
          <AppLayout><ManageUsers /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/admin/activity-logs" element={
        <ProtectedRoute allowedRoles={['superadmin']}>
          <AppLayout><ActivityLogsPage /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Technician Routes */}
      <Route path="/technician" element={
        <ProtectedRoute allowedRoles={['technician']}>
          <AppLayout><TechDashboard /></AppLayout>
        </ProtectedRoute>
      } />
      <Route path="/technician/tasks" element={
        <ProtectedRoute allowedRoles={['technician']}>
          <AppLayout><MyTasks /></AppLayout>
        </ProtectedRoute>
      } />

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to={getDefaultRedirect()} replace />} />
    </Routes>
  );
};

/**
 * Main App Component
 * Wraps everything in Providers
 */
function App() {
  return (
    <ThemeProvider>
      <Router>
        <AuthProvider>
          <SocketProvider>
            <NotificationProvider>
              <ThemeToggle />
              <AppRoutes />
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 4000,
                  style: {
                    background: '#1a1a3e',
                    color: '#e8e8f0',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '10px',
                  },
                }}
              />
              <LogoutModal />
            </NotificationProvider>
          </SocketProvider>
        </AuthProvider>
      </Router>
    </ThemeProvider>
  );
}

export default App;
