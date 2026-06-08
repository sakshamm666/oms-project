/**
 * ============================================
 * AUTH CONTEXT - AuthContext.jsx
 * ============================================
 * 
 * WHY THIS FILE EXISTS:
 * React Context API provides a way to share state
 * across all components without "prop drilling".
 * 
 * AuthContext stores:
 * - Current user info (name, email, role, token)
 * - Login/Logout/Register functions
 * - Loading state
 * 
 * Every component can access auth state via useAuth() hook
 */

import { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';

// Create the context
const AuthContext = createContext(null);

/**
 * AuthProvider Component
 * Wraps the entire app to provide auth state everywhere
 */
export const AuthProvider = ({ children }) => {
  // Initialize user from localStorage (persists across page refreshes)
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('userInfo');
    return stored ? JSON.parse(stored) : null;
  });
  const [loading, setLoading] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  /**
   * Login function (Supports both Legacy and OTP flows)
   * @param {Object|String} arg1 - UserData object or Email
   * @param {String} arg2 - Token or Password
   */
  const login = async (arg1, arg2) => {
    setLoading(true);
    try {
      let data;
      // If arg1 is an object, it's the new OTP flow with direct user data
      if (typeof arg1 === 'object' && arg2) {
        data = { ...arg1, token: arg2 };
      } else {
        // Legacy flow (Email, Password)
        data = await authService.login({ email: arg1, password: arg2 });
      }

      // Save to state and localStorage
      setUser(data);
      localStorage.setItem('userInfo', JSON.stringify(data));
      return data;
    } catch (error) {
      throw error.response?.data?.message || 'Login failed';
    } finally {
      setLoading(false);
    }
  };

  /**
   * Register function
   */
  const register = async (userData) => {
    setLoading(true);
    try {
      const data = await authService.register(userData);
      setUser(data);
      localStorage.setItem('userInfo', JSON.stringify(data));
      return data;
    } catch (error) {
      throw error.response?.data?.message || 'Registration failed';
    } finally {
      setLoading(false);
    }
  };

  /**
   * Logout function
   */
  const logout = () => {
    setUser(null);
    localStorage.removeItem('userInfo');
    setIsLogoutModalOpen(false);
    // Note: Socket disconnect handled in SocketContext
  };

  /**
   * Logout Modal Control
   */
  const openLogoutModal = () => setIsLogoutModalOpen(true);
  const closeLogoutModal = () => setIsLogoutModalOpen(false);

  /**
   * Update User function (Syncs state after profile changes)
   */
  const updateUser = (updatedData) => {
    // Merge new data with current user (to keep the token)
    const newUser = { ...user, ...updatedData };
    setUser(newUser);
    localStorage.setItem('userInfo', JSON.stringify(newUser));
  };

  // Value object provided to all children
  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser,
    isLogoutModalOpen,
    openLogoutModal,
    closeLogoutModal,
    isAuthenticated: !!user,
    isSuperAdmin: user?.role === 'superadmin',
    isAdmin: user?.role === 'admin' || user?.role === 'superadmin',
    isTechnician: user?.role === 'technician',
    isUser: user?.role === 'user',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Custom Hook: useAuth()
 * Use this in any component to access auth state
 * 
 * Example:
 * const { user, login, logout } = useAuth();
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
