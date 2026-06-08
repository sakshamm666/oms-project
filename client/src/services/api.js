/**
 * ============================================
 * AXIOS API INSTANCE - api.js
 * ============================================
 * 
 * WHY THIS FILE EXISTS:
 * Instead of writing the full URL and headers in every
 * API call, we create ONE configured Axios instance.
 * All API calls use this instance.
 * 
 * WHAT IT DOES:
 * 1. Sets base URL for all API requests
 * 2. Automatically attaches JWT token to every request
 * 3. Handles 401 (unauthorized) errors globally
 */

import axios from 'axios';

// Create Axios instance with base config
const api = axios.create({
  baseURL: '/api', // Proxied via Vite config
});

/**
 * REQUEST INTERCEPTOR
 * Runs before every request is sent
 * Automatically attaches the JWT token from localStorage
 */
api.interceptors.request.use(
  (config) => {
    // Get user info from localStorage
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
      const { token } = JSON.parse(userInfo);
      if (token) {
        // Attach token to Authorization header
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * RESPONSE INTERCEPTOR
 * Runs after every response is received
 * Handles global error cases like expired tokens
 */
api.interceptors.response.use(
  (response) => response, // Success: pass through
  (error) => {
    // If 401 (Unauthorized) — token expired or invalid
    if (error.response && error.response.status === 401) {
      // Clear stored user data
      localStorage.removeItem('userInfo');
      // Redirect to login (if not already there)
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
