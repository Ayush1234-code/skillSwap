import mongoose from 'mongoose';
import asyncHandler from '../utils/asyncHandler.js';
import { AppError } from '../utils/errors.js';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { isUserOnline } from '../config/socket.js';

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 200;

const toMessageJson = (doc) => ({
  id: String(doc._id),
  sender: String(doc.sender),
  receiver: String(doc.receiver),
  content: doc.content,
  read: doc.read,
  createdAt: doc.createdAt,
});

/**
 * GET /api/messages/conversations
 * Every distinct 1:1 conversation for the current user, newest first.
 */
const getConversations = asyncHandler(async (req, res) => {
  const me = new mongoose.Types.ObjectId(req.user._id);

  const rows = await Message.aggregate([
    { $match: { $or: [{ sender: me }, { receiver: me }] } },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: { $cond: [{ $eq: ['$sender', me] }, '$receiver', '$sender'] },
        lastMessage: { $first: '$$ROOT' },
        unread: { $sum: { $cond: [{ $and: [{ $eq: ['$receiver', me] }, { $eq: ['$read', false] }] }, 1, 0] } },
      },
    },
    { $sort: { 'lastMessage.createdAt': -1 } },
    { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'peer' } },
    { $unwind: '$peer' },
    {
      $project: {
        peerId: '$_id',
        'peer.name': '$peer.name',
        'peer.profilePicture': '$peer.profilePicture',
        lastMessage: {
          content: '$lastMessage.content',
          sender: '$lastMessage.sender',
          read: '$lastMessage.read',
          createdAt: '$lastMessage.createdAt',
        },
        unread: 1,
      },
    },
  ]);

  const data = rows.map((row) => ({
    peer: {
      id: String(row.peerId),
      name: row.peer.name,
      profilePicture: row.peer.profilePicture ?? '',
      online: isUserOnline(row.peerId),
    },
    lastMessage: {
      content: row.lastMessage.content,
      sender: String(row.lastMessage.sender),
      read: row.lastMessage.read,
      createdAt: row.lastMessage.createdAt,
    },
    unread: row.unread,
  }));

  return res.json({ success: true, data, meta: { count: data.length } });
});

/**
 * GET /api/messages/:userId
 * Full 1:1 history with a specific user (most recent `limit`, chronological order).
 */
const getMessagesWithUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const me = String(req.user._id);

  if (!mongoose.isValidObjectId(userId)) {
    throw new AppError('Invalid user id.', 400);
  }
  if (userId === me) {
    throw new AppError('Cannot open a conversation with yourself.', 400);
  }

  const peer = await User.findById(userId).select('name profilePicture');
  if (!peer) {
    throw new AppError('User not found.', 404);
  }

  const limit = Math.min(Number(req.query.limit) || DEFAULT_LIMIT, MAX_LIMIT);

  const messages = await Message.find({
    $or: [
      { sender: me, receiver: userId },
      { sender: userId, receiver: me },
    ],
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  messages.reverse();

  return res.json({
    success: true,
    data: {
      peer: {
        id: String(peer._id),
        name: peer.name,
        profilePicture: peer.profilePicture ?? '',
        online: isUserOnline(peer._id),
      },
      messages: messages.map(toMessageJson),
    },
  });
});

export { getConversations, getMessagesWithUser };