import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { SOCKET_URL } from './config.js';
import { useAuth } from '../context/AuthContext.jsx';
import { getAuthUser } from '../utils/auth.js';

/**
 * Socket.IO bindings. One socket shared app-wide.
 * - Reconnects whenever the auth token changes, so a socket is guaranteed
 *   right after login/signup (not only after a page refresh).
 * - Authenticated with the JWT at handshake time (server rejects invalid tokens).
 * - Tracks live online/offline presence into `onlineUsers`.
 * - Emits join_user once connected so the server can confirm identity / mark read.
 */
const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { token } = useAuth() ?? {};
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState(() => new Set());

  useEffect(() => {
    if (!token) {
      setConnected(false);
      setOnlineUsers(new Set());
      return undefined;
    }

    if (!SOCKET_URL) {
      console.error('[config] Socket.IO is unavailable because VITE_API_URL is not configured.');
      return undefined;
    }

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      const user = getAuthUser();
      socket.emit('join_user', { userId: user?.id ?? user?._id });
    });
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', () => setConnected(false));

    socket.on('online_users', (ids) => setOnlineUsers(new Set(ids ?? [])));
    socket.on('user_online', ({ userId }) => {
      setOnlineUsers((prev) => {
        if (!userId) return prev;
        const next = new Set(prev);
        next.add(userId);
        return next;
      });
    });
    socket.on('user_offline', ({ userId }) => {
      setOnlineUsers((prev) => {
        const next = new Set(prev);
        next.delete(userId);
        return next;
      });
    });

    return () => {
      socket.disconnect();
      if (socketRef.current === socket) socketRef.current = null;
      setConnected(false);
    };
  }, [token]);

  const value = useMemo(() => ({ socket: socketRef.current, connected, onlineUsers }), [connected, onlineUsers]);

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
}

export function useSocket() {
  return useContext(SocketContext);
}
