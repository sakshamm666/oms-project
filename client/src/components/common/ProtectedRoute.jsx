/**
 * ============================================
 * PROTECTED ROUTE - ProtectedRoute.jsx
 * ============================================
 * 
 * Guards routes based on authentication + role.
 * If not logged in → redirect to /login
 * If wrong role → redirect to their dashboard
 */

import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated } = useAuth();

  // Not logged in → go to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check if user's role is allowed
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to their own dashboard
    const dashboardMap = {
      superadmin: '/admin',
      admin: '/admin',
      technician: '/technician',
      user: '/dashboard',
    };
    return <Navigate to={dashboardMap[user.role] || '/login'} replace />;
  }

  return children;
};

export default ProtectedRoute;
