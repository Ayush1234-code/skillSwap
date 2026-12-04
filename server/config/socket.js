import { Server } from 'socket.io';
import mongoose from 'mongoose';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { socketAuth } from '../middleware/socketAuth.js';
import { notifyUser } from '../services/notificationService.js';

/**
 * Realtime chat engine. Security model:
 *  - Handshake is authenticated with the same JWT as the REST API.
 *  - `socket.data.user` is set only by the auth middleware — message senders are
 *    always derived from it, never from client-supplied payloads.
 *  - Read receipts may only be stamped on messages whose receiver is the caller.
 *  - Every user automatically lives in room `user:<id>`; events are fanned out
 *    exclusively to the people involved in a conversation.
 */

const online = new Map(); // userId -> Set of connected socket ids (multi-tab aware)
const userRoom = (userId) => `user:${userId}`;

let ioRef = null;
export const getIO = () => ioRef;

const toPublicMessage = (doc) => ({
  id: String(doc._id),
  sender: String(doc.sender),
  receiver: String(doc.receiver),
  content: doc.content,
  read: doc.read,
  createdAt: doc.createdAt,
});

const markOnline = (userId, socketId) => {
  if (!online.has(userId)) online.set(userId, new Set());
  online.get(userId).add(socketId);
};

const markOffline = (userId, socketId) => {
  const sockets = online.get(userId);
  if (!sockets) return true;
  sockets.delete(socketId);
  if (sockets.size === 0) {
    online.delete(userId);
    return true; // userId went fully offline
  }
  return false;
};

/* Helpers consumed by the REST layer too */
export const isUserOnline = (userId) => online.has(String(userId));
export const getOnlineUserIds = () => [...online.keys()];

/**
 * Attach Socket.IO to the existing HTTP server.
 */
export const initSocketIO = (httpServer, { corsOrigins } = {}) => {
  const io = new Server(httpServer, {
    cors: { origin: corsOrigins?.length ? corsOrigins : true, credentials: true },
    maxHttpBufferSize: 1e6,
  });

  ioRef = io;

  io.use(socketAuth);

  io.on('connection', (socket) => {
    const user = socket.data.user;
    const userId = user.id;

    socket.join(userRoom(userId));
    markOnline(userId, socket.id);

    // Hydrate the newcomer with the online list, then tell everyone it changed.
    socket.emit('online_users', getOnlineUserIds());
    io.emit('user_online', { userId, name: user.name, profilePicture: user.profilePicture });

    /**
     * join_user — confirms the handshake identity and (optionally) marks a
     * conversation as read when the user re-enters an open chat.
     * payload: { userId?  }
     */
    socket.on('join_user', async (payload = {}, ack) => {
      const fromUserId = payload?.userId ? String(payload.userId) : null;

      if (fromUserId && mongoose.isValidObjectId(fromUserId) && fromUserId !== userId) {
        try {
          await markConversationRead(io, { me: userId, from: fromUserId });
        } catch {
          /* receipts are best-effort */
        }
      }

      if (typeof ack === 'function') {
        ack({ ok: true, userId, name: user.name });
      }
    });

    /**
     * send_message — persists and fans out a new message.
     * payload: { receiverId, content } (ack optional)
     */
    socket.on('send_message', async (payload, ack) => {
      const respond = (result) => {
        if (typeof ack === 'function') ack(result);
      };

      try {
        const receiverId = payload?.receiverId ? String(payload.receiverId) : '';
        const content = String(payload?.content ?? '').trim();

        if (!mongoose.isValidObjectId(receiverId)) return respond({ ok: false, message: 'Invalid receiver.' });
        if (!content) return respond({ ok: false, message: 'Message content is required.' });
        if (content.length > 2000) return respond({ ok: false, message: 'Message is too long (2000 max).' });
        if (receiverId === userId) return respond({ ok: false, message: 'You cannot message yourself.' });

        const receiver = await User.exists({ _id: receiverId });
        if (!receiver) return respond({ ok: false, message: 'Receiver not found.' });

        const message = await Message.create({
          sender: userId,
          receiver: receiverId,
          content,
          read: false,
        });

        const pub = toPublicMessage(message);

        io.to(userRoom(userId)).emit('receive_message', { message: pub, direction: 'outgoing' });
        io.to(userRoom(receiverId)).emit('receive_message', { message: pub, direction: 'incoming' });

        notifyUser({
          recipient: receiverId,
          actor: userId,
          type: 'message',
          title: `New message from ${user.name}`,
          body: content.slice(0, 120),
          link: `/messages?peer=${userId}`,
          data: { messageId: String(message._id) },
        });

        return respond({ ok: true, message: pub, tempId: payload?.tempId });
      } catch (err) {
        console.error('[socket] send_message failed:', err.message);
        return respond({ ok: false, message: 'Failed to send message.' });
      }
    });

    /**
     * typing — tells the peer that the current user is typing.
     * payload: { receiverId }
     */
    socket.on('typing', ({ receiverId } = {}) => {
      if (!receiverId || !mongoose.isValidObjectId(receiverId)) return;
      io.to(userRoom(String(receiverId))).emit('typing', { senderId: userId, senderName: user.name });
    });

    /**
     * stop_typing — tells the peer typing has stopped.
     * payload: { receiverId }
     */
    socket.on('stop_typing', ({ receiverId } = {}) => {
      if (!receiverId || !mongoose.isValidObjectId(receiverId)) return;
      io.to(userRoom(String(receiverId))).emit('stop_typing', { senderId: userId });
    });

    /**
     * mark_as_read — stamps read=true on every UNREAD message the caller received
     * from `userId`, then notifies that sender for the read receipt.
     * payload: { userId }  (the peer whose messages the caller is reading)
     */
    socket.on('mark_as_read', async ({ userId: fromUserId } = {}) => {
      if (!fromUserId || !mongoose.isValidObjectId(fromUserId)) return;

      const result = await Message.updateMany(
        { sender: fromUserId, receiver: userId, read: false },
        { $set: { read: true } }
      );

      if (result.modifiedCount > 0) {
        io.to(userRoom(String(fromUserId))).emit('messages_read', { readBy: userId, count: result.modifiedCount });
      }
    });

    socket.on('disconnect', () => {
      const wentOffline = markOffline(userId, socket.id);
      if (wentOffline) {
        io.emit('user_offline', { userId, name: user.name });
      }
    });
  });

  return io;
};

/**
 * Mark a 1:1 conversation as read (used by join_user).
 */
const markConversationRead = async (io, { me, from }) => {
  const result = await Message.updateMany(
    { sender: from, receiver: me, read: false },
    { $set: { read: true } }
  );
  if (result.modifiedCount > 0) {
    io.to(userRoom(String(from))).emit('messages_read', { readBy: me, count: result.modifiedCount });
  }
};