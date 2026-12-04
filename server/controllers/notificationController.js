import mongoose from 'mongoose';
import asyncHandler from '../utils/asyncHandler.js';
import { AppError } from '../utils/errors.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { toPublicNotification } from '../services/notificationService.js';
import { getIO } from '../config/socket.js';

const DEFAULT_LIMIT = 30;
const MAX_LIMIT = 100;

/**
 * GET /api/notifications?limit=
 * Newest-first list for the current user plus the running unread count,
 * so polling/refresh stays in sync even when sockets were missed.
 */
const getNotifications = asyncHandler(async (req, res) => {
  const me = req.user._id;
  const limit = Math.min(Number(req.query.limit) || DEFAULT_LIMIT, MAX_LIMIT);

  const [notifications, unreadCount, total] = await Promise.all([
    Notification.find({ recipient: me })
      .populate('actor', 'name profilePicture')
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean(),
    Notification.countDocuments({ recipient: me, read: false }),
    Notification.countDocuments({ recipient: me }),
  ]);

  return res.json({
    success: true,
    data: notifications.map(toPublicNotification),
    meta: { unread: unreadCount, total, returned: notifications.length, limit },
  });
});

/**
 * PUT /api/notifications/:id/read
 * Mark a single notification read (owner only).
 */
const markRead = asyncHandler(async (req, res) => {
  const me = req.user._id;
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid notification id.', 400);
  }

  const notification = await Notification.findOneAndUpdate(
    { _id: id, recipient: me },
    { $set: { read: true } },
    { new: true }
  ).populate('actor', 'name profilePicture');

  if (!notification) {
    throw new AppError('Notification not found.', 404);
  }

  const unread = await Notification.countDocuments({ recipient: me, read: false });

  return res.json({
    success: true,
    data: { notification: toPublicNotification(notification), unread },
  });
});

/**
 * PUT /api/notifications/read-all
 * Mark every notification of the current user as read.
 */
const markAllRead = asyncHandler(async (req, res) => {
  const me = req.user._id;

  await Notification.updateMany({ recipient: me, read: false }, { $set: { read: true } });

  return res.json({ success: true, data: { unread: 0 } });
});

/**
 * POST /api/notifications/connect
 * Send a lightweight connection request: body { userId }.
 */
const sendConnect = asyncHandler(async (req, res) => {
  const me = req.user._id;
  const { userId } = req.body ?? {};

  if (!userId || !mongoose.isValidObjectId(userId)) {
    throw new AppError('A valid user id is required.', 400);
  }
  if (String(userId) === String(me)) {
    throw new AppError('You cannot connect with yourself.', 400);
  }

  const peer = await User.findById(userId).select('name profilePicture');
  if (!peer) {
    throw new AppError('User not found.', 404);
  }

  const requester = await User.findById(me).select('name profilePicture skillsToTeach skillsToLearn');
  const teaches = (requester?.skillsToTeach ?? []).map((s) => s.name).filter(Boolean).slice(0, 3).join(', ');

  const notification = await toPublicNotification(
    await Notification.create({
      recipient: userId,
      actor: me,
      type: 'connect',
      title: `${requester?.name ?? 'Someone'} wants to connect`,
      body: teaches ? `They can teach ${teaches}.` : 'Requested a connection with you.',
      link: `/profile/${String(me)}`,
      data: { connectFrom: String(me) },
      read: false,
    })
  );

  getIO()?.to(`user:${String(userId)}`).emit('notification:new', { notification });

  return res.status(201).json({ success: true, data: notification });
});

export { getNotifications, markRead, markAllRead, sendConnect };