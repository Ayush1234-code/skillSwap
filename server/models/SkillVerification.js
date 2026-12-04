import mongoose from 'mongoose';
import { EXPERIENCE_LEVELS } from './User.js';

export const VERIFICATION_STATUSES = ['IN_PROGRESS', 'COMPLETED', 'EXPIRED'];

export const QUESTION_TYPES = ['multiple_choice', 'practical'];

export const LEVEL_BANDS = [
  { min: 80, level: 'Expert' },
  { min: 60, level: 'Advanced' },
  { min: 40, level: 'Intermediate' },
  { min: 0, level: 'Beginner' },
];

export const scoreToLevel = (score) => {
  const band = LEVEL_BANDS.find((b) => score >= b.min) ?? LEVEL_BANDS[LEVEL_BANDS.length - 1];
  return band.level;
};

const questionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    type: { type: String, enum: QUESTION_TYPES, required: true },
    question: { type: String, required: true, trim: true, maxlength: [400, 'Question too long'] },
    choices: { type: [String], default: [] },
    correctIndex: { type: Number, default: -1 },
    modelAnswer: { type: String, trim: true, maxlength: [800, 'Reference answer too long'], default: '' },
    userAnswer: { type: String, default: '' },
    isCorrect: { type: Boolean, default: false },
    points: { type: Number, default: 0 },
  },
  { _id: false }
);

const skillVerificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
      index: true,
    },
    skill: {
      type: String,
      required: [true, 'Skill is required'],
      trim: true,
      minlength: [1, 'Skill cannot be empty'],
      maxlength: [80, 'Skill must be at most 80 characters'],
    },
    claimedLevel: { type: String, enum: EXPERIENCE_LEVELS, required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
    status: {
      type: String,
      enum: VERIFICATION_STATUSES,
      default: 'IN_PROGRESS',
      index: true,
    },
    questions: { type: [questionSchema], default: [] },
    maxScore: { type: Number, default: 100 },
    earnedScore: { type: Number, default: 0 },
    score: { type: Number, default: 0 },
    level: { type: String, enum: EXPERIENCE_LEVELS, default: 'Beginner' },
    mcqScore: { type: Number, default: 0 },
    practicalScore: { type: Number, default: 0 },
    feedback: { type: String, trim: true, maxlength: [1500, 'Feedback too long'], default: '' },
    timeLimitSeconds: { type: Number, required: true },
    startedAt: { type: Date, default: Date.now },
    submittedAt: Date,
    verifiedAt: Date,
    timeSpentSeconds: { type: Number, default: 0 },
  },
  { timestamps: true }
);

skillVerificationSchema.index({ user: 1, skill: 1, createdAt: -1 });

skillVerificationSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const SkillVerification = mongoose.model('SkillVerification', skillVerificationSchema);

export default SkillVerification;