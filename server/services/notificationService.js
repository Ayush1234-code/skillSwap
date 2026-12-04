import Notification from '../models/Notification.js';
import { getIO } from '../config/socket.js';

const toPublic = (doc) => ({
  id: String(doc._id),
  type: doc.type,
  title: doc.title,
  body: doc.body ?? '',
  link: doc.link ?? '',
  data: doc.data ?? {},
  read: doc.read,
  actor:
    doc.actor && typeof doc.actor === 'object' && doc.actor._id
      ? {
          id: String(doc.actor._id),
          name: doc.actor.name ?? '',
          profilePicture: doc.actor.profilePicture ?? '',
        }
      : null,
  createdAt: doc.createdAt,
});

/**
 * Persist a notification and push it live to the recipient over Socket.IO.
 * Never throws — notification failures must not break the core flow.
 */
export async function notifyUser({ recipient, actor = null, type, title, body = '', link = '', data = {} }) {
  try {
    const notification = await Notification.create({
      recipient,
      actor: actor ?? undefined,
      type,
      title,
      body,
      link,
      data,
      read: false,
    });

    const io = getIO();
    if (io) {
      io.to(`user:${String(recipient)}`).emit('notification:new', {
        notification: toPublic(notification),
      });
    }

    return notification;
  } catch (err) {
    console.error('[notifications] notifyUser failed:', err.message);
    return null;
  }
}

export const toPublicNotification = toPublic;