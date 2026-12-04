import mongoose from 'mongoose';

export const NOTIFICATION_TYPES = ['message', 'session', 'match', 'connect', 'system'];

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recipient is required'],
      index: true,
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    type: { type: String, enum: NOTIFICATION_TYPES, default: 'system', index: true },
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: [120, 'Title too long'] },
    body: { type: String, trim: true, maxlength: [500, 'Body too long'], default: '' },
    link: { type: String, trim: true, maxlength: [300, 'Link too long'], default: '' },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
    read: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, read: 1 });

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;