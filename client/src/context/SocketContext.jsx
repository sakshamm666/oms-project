/**
 * ============================================
 * SOCKET CONTEXT - SocketContext.jsx
 * ============================================
 * 
 * WHY THIS FILE EXISTS:
 * Manages the Socket.IO connection lifecycle.
 * Connects when user logs in, disconnects on logout.
 * Provides socket instance to all components.
 */

import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      // Connect to Socket.IO server
      const newSocket = io('http://localhost:5005', {
        autoConnect: true,
      });

      newSocket.on('connect', () => {
        console.log('🔌 Socket connected:', newSocket.id);
        // Register this user with the server
        newSocket.emit('register', user._id);
      });

      newSocket.on('disconnect', () => {
        console.log('🔌 Socket disconnected');
      });

      setSocket(newSocket);

      // Cleanup on unmount or user change
      return () => {
        newSocket.close();
      };
    } else {
      // No user → close socket
      if (socket) {
        socket.close();
        setSocket(null);
      }
    }
  }, [user?._id]); // Re-run when user changes

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};

/**
 * Custom Hook: useSocket()
 * Access the socket instance in any component
 */
export const useSocket = () => {
  return useContext(SocketContext);
};

export default SocketContext;
