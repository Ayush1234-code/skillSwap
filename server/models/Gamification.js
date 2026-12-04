import mongoose from 'mongoose';

const unlockedBadgeSchema = new mongoose.Schema(
  {
    code: { type: String, required: true },
    unlockedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const gamificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User is required'],
      unique: true,
      index: true,
    },
    totalPoints: { type: Number, min: 0, default: 0 },
    badges: { type: [unlockedBadgeSchema], default: [] },
    lastActivityAt: { type: Date },
  },
  { timestamps: true }
);

gamificationSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const Gamification = mongoose.model('Gamification', gamificationSchema);

export default Gamification;