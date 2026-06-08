/**
 * ============================================
 * SERVER ENTRY POINT - server.js
 * ============================================
 * 
 * WHY THIS FILE EXISTS:
 * This is where EVERYTHING starts. When you run
 * `npm start`, Node.js executes this file.
 * 
 * WHAT IT DOES (in order):
 * 1. Loads environment variables from .env
 * 2. Imports all dependencies
 * 3. Connects to MongoDB
 * 4. Sets up Express middleware (CORS, JSON parsing, etc.)
 * 5. Registers all API routes
 * 6. Sets up Socket.IO for real-time events
 * 7. Starts the HTTP server
 * 
 * ARCHITECTURE NOTE:
 * Express creates the app, but we wrap it with
 * http.createServer() because Socket.IO needs
 * the raw HTTP server, not just Express.
 */

// Step 1: Load environment variables FIRST (before anything else)
require('dotenv').config();

// Step 2: Import dependencies
const express = require('express');
const http = require('http');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const path = require('path');

// Import our modules
const connectDB = require('./config/db');
const { initSocket } = require('./config/socket');
const errorHandler = require('./middleware/errorHandler');

// Import route files
const authRoutes = require('./routes/authRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const outageRoutes = require('./routes/outageRoutes');
const technicianRoutes = require('./routes/technicianRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const userRoutes = require('./routes/userRoutes');
const activityRoutes = require('./routes/activityRoutes');

// Step 3: Connect to MongoDB
connectDB();

// Step 4: Create Express app
const app = express();

// Step 5: Create HTTP server (needed for Socket.IO)
const server = http.createServer(app);

// Step 6: Initialize Socket.IO
initSocket(server);

// ============================================
// MIDDLEWARE SETUP
// ============================================

// Security headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// CORS - Allow frontend to communicate with backend
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

// Parse JSON request bodies
app.use(express.json({ limit: '10mb' }));

// Parse URL-encoded form data
app.use(express.urlencoded({ extended: true }));

// HTTP request logger (only in development)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Serve uploaded files as static assets
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ============================================
// API ROUTES
// ============================================

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: '⚡ OMS API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/outages', outageRoutes);
app.use('/api/technicians', technicianRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/users', userRoutes);
app.use('/api/activity', activityRoutes);

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler for non-existent routes
app.use((req, res, next) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler (must be last middleware)
app.use(errorHandler);

// ============================================
// START SERVER
// ============================================

const PORT = process.env.PORT || 5005;

server.listen(PORT, () => {
  console.log('');
  console.log('============================================');
  console.log('⚡ OMS - Outage Management System');
  console.log('============================================');
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV}`);
  console.log(`🌐 API URL: http://localhost:${PORT}/api`);
  console.log(`🔌 Socket.IO: Active`);
  console.log('============================================');
  console.log('');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Promise Rejection:', err.message);
  server.close(() => process.exit(1));
});
