/**
 * ============================================
 * USER ROUTES - userRoutes.js
 * ============================================
 * 
 * Maps HTTP endpoints for Super Admin management tasks.
 * All routes here are restricted to the Super Admin.
 */

const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  deleteUser,
  getUserProfile,
  updateUserProfile,
  createAdminAccount,
  createTechnicianAccount,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const upload = require('../middleware/uploadMiddleware');

// All routes require authentication
router.use(protect);

// Personal Profile routes (Any authenticated user)
router.get('/profile', getUserProfile);
router.put('/profile', upload.single('avatar'), updateUserProfile);

// Admin-only routes
router.use(authorize('superadmin'));
router.get('/', getAllUsers);
router.post('/create-admin', createAdminAccount);
router.post('/create-technician', createTechnicianAccount);
router.delete('/:id', deleteUser);


module.exports = router;
