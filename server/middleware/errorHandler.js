/**
 * ============================================
 * ERROR HANDLER - errorHandler.js
 * ============================================
 * 
 * WHY THIS FILE EXISTS:
 * Instead of writing try-catch in every controller,
 * we have this centralized error handler.
 * If any error is thrown or passed via next(error),
 * it ends up here.
 * 
 * WHAT IT DOES:
 * 1. Catches all unhandled errors
 * 2. Formats them into a consistent JSON response
 * 3. Handles common MongoDB/Mongoose errors specifically
 * 4. Sends appropriate HTTP status codes
 */

const errorHandler = (err, req, res, next) => {
  // Use error's status code or default to 500
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // ---- Handle specific MongoDB/Mongoose errors ----

  // Duplicate key error (e.g., duplicate email)
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `Duplicate value: ${field} already exists`;
  }

  // Mongoose validation error (e.g., required field missing)
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const errors = Object.values(err.errors).map((e) => e.message);
    message = errors.join(', ');
  }

  // Invalid ObjectId (e.g., /api/complaints/invalid-id)
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired, please login again';
  }

  // Log error in development
  if (process.env.NODE_ENV === 'development') {
    console.error('❌ Error:', err);
  }

  // Send JSON response
  res.status(statusCode).json({
    success: false,
    message,
    // Only show stack trace in development
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};

module.exports = errorHandler;
