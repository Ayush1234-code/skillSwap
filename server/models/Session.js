import mongoose from 'mongoose';

export const SESSION_STATUSES = ['PENDING', 'ACCEPTED', 'REJECTED', 'COMPLETED', 'CANCELLED'];

export const SESSION_ACTIONS = ['CREATE', 'ACCEPT', 'REJECT', 'CANCEL', 'RESCHEDULE', 'COMPLETE', 'FEEDBACK'];
export const MEETING_STATUSES = ['NOT_CREATED', 'CREATING', 'READY', 'FAILED', 'CANCELLED', 'CANCEL_FAILED'];

const historySchema = new mongoose.Schema(
  {
    action: { type: String, enum: SESSION_ACTIONS, required: true },
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { _id: false, timestamps: { createdAt: 'at', updatedAt: false } }
);

const feedbackSchema = new mongoose.Schema(
  {
    from: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, trim: true, maxlength: 500, default: '' },
    submittedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const sessionSchema = new mongoose.Schema(
  {
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Requester is required'],
    },
    peer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Peer is required'],
    },
    skill: {
      type: String,
      required: [true, 'Skill is required'],
      trim: true,
      minlength: [1, 'Skill cannot be empty'],
      maxlength: [80, 'Skill must be at most 80 characters'],
    },
    category: { type: String, trim: true, default: '' },
    startsAt: {
      type: Date,
      required: [true, 'Session start time is required'],
    },
    durationMinutes: {
      type: Number,
      required: [true, 'Duration is required'],
      min: [15, 'Duration must be at least 15 minutes'],
      max: [240, 'Duration cannot exceed 4 hours'],
    },
    message: {
      type: String,
      trim: true,
      maxlength: [1000, 'Message must be at most 1000 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: SESSION_STATUSES,
      default: 'PENDING',
      index: true,
    },
    calendarEventId: { type: String, default: '' },
    meetingUrl: { type: String, default: '' },
    meetingStatus: { type: String, enum: MEETING_STATUSES, default: 'NOT_CREATED', index: true },
    meetingCreatedAt: { type: Date, default: null },
    feedback: { type: [feedbackSchema], default: [] },
    history: { type: [historySchema], default: [] },
  },
  { timestamps: true }
);

sessionSchema.index({ requester: 1, startsAt: 1 });
sessionSchema.index({ peer: 1, startsAt: 1 });
sessionSchema.index({ status: 1, startsAt: 1 });

const Session = mongoose.model('Session', sessionSchema);

export default Session;
