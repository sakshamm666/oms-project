/**
 * ============================================
 * AUTH ROUTES - authRoutes.js
 * ============================================
 * 
 * Maps HTTP endpoints to controller functions.
 * Think of routes as the "address" and controllers
 * as the "building" at that address.
 */

const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getOTP,
  verifyOTP,
  createAdminAccount,
  getUserProfile,
  updateUserProfile,
  forgotPassword,
  resetPassword,
  loginPassword
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const upload = require('../middleware/uploadMiddleware');

// Public routes (no authentication needed)
router.post('/register', upload.single('avatar'), registerUser);
router.post('/login', loginUser);
router.post('/login-password', loginPassword);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/otp', getOTP);
router.post('/verify', verifyOTP);

// Private routes (JWT required)
router.post('/admin', protect, authorize('superadmin'), createAdminAccount); // POST /api/auth/admin (Super Admin only)
router.get('/profile', protect, getUserProfile);    // GET /api/auth/profile
router.put('/profile', protect, updateUserProfile); // PUT /api/auth/profile

module.exports = router;
