/**
 * ============================================
 * AUTH MIDDLEWARE - authMiddleware.js
 * ============================================
 * 
 * WHY THIS FILE EXISTS:
 * Protects API routes from unauthorized access.
 * Every protected route passes through this middleware first.
 * 
 * HOW IT WORKS:
 * 1. Client sends request with "Authorization: Bearer <token>" header
 * 2. This middleware extracts the token
 * 3. Verifies it using JWT secret
 * 4. Finds the user in database
 * 5. Attaches user object to req.user
 * 6. Allows the request to proceed
 * 
 * If token is missing or invalid → 401 Unauthorized
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  // Check if Authorization header exists and starts with "Bearer"
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Extract token from "Bearer <token>"
      token = req.headers.authorization.split(' ')[1];

      // Verify token — throws error if invalid/expired
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Find user by ID from token payload
      // .select('-password') excludes password from result
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({ message: 'User not found' });
      }

      // ✅ User authenticated — proceed to next middleware/controller
      next();
    } catch (error) {
      console.error('Auth Error:', error.message);
      return res.status(401).json({ message: 'Not authorized, token invalid' });
    }
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }
};

module.exports = { protect };
