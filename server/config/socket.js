/**
 * ============================================
 * SOCKET.IO CONFIGURATION - socket.js
 * ============================================
 * 
 * WHY THIS FILE EXISTS:
 * Centralizes all Socket.IO setup so we can import
 * the `io` instance anywhere in the backend to emit events.
 * 
 * WHAT IT DOES:
 * 1. Initializes Socket.IO with CORS settings
 * 2. Handles user connections/disconnections
 * 3. Maps userId -> socketId for targeted notifications
 * 4. Exports `io` and helper functions
 */

const { Server } = require('socket.io');

let io;

// Store connected users: { userId: socketId }
const connectedUsers = new Map();

/**
 * Initialize Socket.IO with the HTTP server
 * @param {Object} httpServer - The HTTP server instance
 */
const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  // Connection handler
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // When a user logs in, they send their userId
    // We map it to their socket ID for targeted notifications
    socket.on('register', (userId) => {
      connectedUsers.set(userId, socket.id);
      console.log(`👤 User ${userId} registered with socket ${socket.id}`);
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      // Remove user from connected map
      for (const [userId, socketId] of connectedUsers.entries()) {
        if (socketId === socket.id) {
          connectedUsers.delete(userId);
          console.log(`👋 User ${userId} disconnected`);
          break;
        }
      }
    });
  });

  return io;
};

/**
 * Get the Socket.IO instance
 * Use this in controllers to emit events
 */
const getIO = () => {
  if (!io) {
    throw new Error('Socket.IO not initialized! Call initSocket() first.');
  }
  return io;
};

/**
 * Send notification to a specific user
 * @param {String} userId - Target user's ID
 * @param {String} event - Event name
 * @param {Object} data - Data to send
 */
const emitToUser = (userId, event, data) => {
  const socketId = connectedUsers.get(userId.toString());
  if (socketId) {
    io.to(socketId).emit(event, data);
    console.log(`📤 Emitted '${event}' to user ${userId}`);
  }
};

/**
 * Broadcast to all connected clients
 * @param {String} event - Event name
 * @param {Object} data - Data to send
 */
const emitToAll = (event, data) => {
  io.emit(event, data);
};

module.exports = { initSocket, getIO, emitToUser, emitToAll, connectedUsers };
