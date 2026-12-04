import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Socket.IO handshake middleware.
 * Expects the JWT in `socket.handshake.auth.token` (same token as the REST API).
 * On success attaches a minimal public user to socket.data and calls next().
 * On failure rejects the handshake (client receives `connect_error`).
 */
const socketAuth = async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error('Authentication token missing.'));
    }
    if (!process.env.JWT_SECRET) {
      return next(new Error('JWT_SECRET is not configured.'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select('name profilePicture email');
    if (!user) {
      return next(new Error('User no longer exists.'));
    }

    socket.data.user = {
      id: String(user._id),
      _id: String(user._id),
      name: user.name,
      profilePicture: user.profilePicture ?? '',
    };

    return next();
  } catch {
    return next(new Error('Unauthorized. Token invalid or expired.'));
  }
};

export { socketAuth };