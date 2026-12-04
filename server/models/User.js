import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

export const EXPERIENCE_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

export const TIME_SLOTS = ['morning', 'afternoon', 'evening'];

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, trim: true, default: '' },
    level: {
      type: String,
      enum: EXPERIENCE_LEVELS,
      default: 'Intermediate',
    },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    verified: { type: Boolean, default: false },
    verificationLevel: { type: String, enum: EXPERIENCE_LEVELS },
    verificationScore: { type: Number, min: 0, max: 100 },
    verifiedAt: { type: Date },
  },
  { _id: false }
);

const availabilitySchema = new mongoose.Schema(
  {
    days: { type: [Number], default: [] },
    slots: { type: [String], enum: TIME_SLOTS, default: [] },
    hours: { type: Number, min: 1, max: 20, default: 5 },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name must be at most 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
    profilePicture: { type: String, default: '' },
    bio: { type: String, trim: true, maxlength: [500, 'Bio must be at most 500 characters'], default: '' },
    location: { type: String, trim: true, default: '' },
    experienceLevel: { type: String, enum: EXPERIENCE_LEVELS, default: 'Beginner' },
    interests: { type: [String], default: [] },
    skillsToTeach: { type: [skillSchema], default: [] },
    skillsToLearn: { type: [skillSchema], default: [] },
    careerGoal: {
      id: { type: String, default: '' },
      label: { type: String, default: '' },
      custom: { type: Boolean, default: false },
    },
    availability: { type: availabilitySchema, default: () => ({ days: [], slots: [], hours: 5 }) },
  },
  { timestamps: true }
);

userSchema.index({ 'skillsToTeach.name': 1 });
userSchema.index({ 'skillsToLearn.name': 1 });

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

const User = mongoose.model('User', userSchema);

export default User;
