/**
 * ============================================
 * JWT TOKEN GENERATOR - generateToken.js
 * ============================================
 * 
 * WHY THIS FILE EXISTS:
 * Creates a JWT (JSON Web Token) for authenticated users.
 * This token is sent to the frontend and stored in localStorage.
 * Every subsequent API request includes this token in headers.
 * 
 * HOW JWT WORKS:
 * 1. User logs in with email + password
 * 2. Server verifies credentials
 * 3. Server creates a JWT containing user's ID
 * 4. Frontend stores this token
 * 5. Frontend sends token with every request
 * 6. Server verifies token to identify the user
 */

const jwt = require('jsonwebtoken');

/**
 * Generate a JWT token
 * @param {String} id - User's MongoDB ObjectId
 * @returns {String} - Signed JWT token
 */
const generateToken = (id) => {
  return jwt.sign(
    { id }, // Payload: what data to encode
    process.env.JWT_SECRET, // Secret key: used to sign/verify
    { expiresIn: process.env.JWT_EXPIRE || '30d' } // Expiry: when token becomes invalid
  );
};

module.exports = generateToken;
