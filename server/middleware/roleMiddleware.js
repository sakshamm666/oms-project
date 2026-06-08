/**
 * ============================================
 * ROLE MIDDLEWARE - roleMiddleware.js
 * ============================================
 * 
 * WHY THIS FILE EXISTS:
 * Even after authentication, not every user should
 * access every route. An admin route shouldn't be
 * accessible by a customer.
 * 
 * HOW IT WORKS:
 * 1. Must be used AFTER authMiddleware (needs req.user)
 * 2. Takes allowed roles as arguments
 * 3. Checks if logged-in user's role is in the allowed list
 * 4. If yes → proceed. If no → 403 Forbidden.
 * 
 * USAGE EXAMPLE:
 * router.get('/admin-only', protect, authorize('admin'), controller)
 * router.get('/staff', protect, authorize('admin', 'technician'), controller)
 */

/**
 * Role-based authorization middleware
 * @param  {...String} roles - Allowed roles (e.g., 'admin', 'technician')
 * @returns {Function} Express middleware
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    // req.user is set by authMiddleware
    if (!req.user) {
      return res.status(401).json({
        message: 'Not authenticated',
      });
    }

    // Check if user's role is in the allowed roles list
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Role '${req.user.role}' is not authorized for this action. Required: ${roles.join(' or ')}`,
      });
    }

    // ✅ User has the right role — proceed
    next();
  };
};

module.exports = { authorize };
