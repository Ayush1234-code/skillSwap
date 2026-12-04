import mongoose from 'mongoose';

export const ACTIVITY_TYPES = [
  'session_accepted',
  'session_learning',
  'session_teaching',
  'verification_completed',
  'goal_completed',
];

export const ACTIVITY_ROLES = ['learner', 'teacher'];

const activityLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
      index: true,
    },
    type: { type: String, enum: ACTIVITY_TYPES, required: [true, 'Type is required'] },
    points: { type: Number, min: 0, default: 0 },
    role: { type: String, enum: ACTIVITY_ROLES, default: null },
    skill: { type: String, trim: true, maxlength: [80, 'Skill must be at most 80 characters'], default: '' },
    durationMinutes: { type: Number, min: 0, default: 0 },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
    eventKey: {
      type: String,
      required: [true, 'eventKey is required'],
      trim: true,
      maxlength: [200, 'eventKey too long'],
    },
  },
  { timestamps: true }
);

activityLogSchema.index({ user: 1, eventKey: 1 }, { unique: true });
activityLogSchema.index({ user: 1, createdAt: -1 });
activityLogSchema.index({ user: 1, type: 1 });

activityLogSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);

export default ActivityLog;