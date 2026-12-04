import Gamification from '../models/Gamification.js';
import ActivityLog from '../models/ActivityLog.js';
import { AppError } from '../utils/errors.js';

export const POINT_RULES = {
  session_learning: 10,
  session_teaching: 15,
  goal_completed: 20,
  verification_completed: 25,
  session_accepted: 0,
};

export const LEVELS = [
  { min: 0, tier: 1, title: 'Rising Star' },
  { min: 100, tier: 2, title: 'Skill Seeker' },
  { min: 300, tier: 3, title: 'Active Swapper' },
  { min: 700, tier: 4, title: 'Certified Mentor' },
];

export const BADGE_DEFS = {
  first_connection: {
    code: 'first_connection',
    name: 'First Connection',
    description: 'Make your first connection with a swap partner.',
    category: 'Social',
    evaluate: (state) => state.connections >= 1,
  },
  helpful_mentor: {
    code: 'helpful_mentor',
    name: 'Helpful Mentor',
    description: 'Teach someone in a completed session.',
    category: 'Teaching',
    evaluate: (state) => state.teachingSessions >= 1,
  },
  skill_explorer: {
    code: 'skill_explorer',
    name: 'Skill Explorer',
    description: 'Complete your first skill verification.',
    category: 'Learning',
    evaluate: (state) => state.verifications >= 1,
  },
  streak_7: {
    code: 'streak_7',
    name: '7 Day Streak',
    description: 'Stay active for 7 days in a row.',
    category: 'Consistency',
    evaluate: (state) => state.bestStreak >= 7,
  },
  streak_30: {
    code: 'streak_30',
    name: '30 Day Streak',
    description: 'Stay active for 30 days in a row.',
    category: 'Consistency',
    evaluate: (state) => state.bestStreak >= 30,
  },
  verified_expert: {
    code: 'verified_expert',
    name: 'Verified Expert',
    description: 'Score 80+ on a skill verification.',
    category: 'Expertise',
    evaluate: (state) => state.hasExpertVerification,
  },
};

const BADGE_CATALOG = Object.values(BADGE_DEFS).map(({ code, name, description, category }) => ({
  code,
  name,
  description,
  category,
}));

/* ------------------------------ date helpers ------------------------------ */

export const dayKey = (value) => {
  const d = new Date(value ?? Date.now());
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
};

const pad = (n) => String(n).padStart(2, '0');

const dayMs = 24 * 60 * 60 * 1000;

/* --------------------------------- level --------------------------------- */

export const levelInfo = (totalPoints) => {
  let idx = 0;
  for (let i = 0; i < LEVELS.length; i += 1) {
    if (totalPoints >= LEVELS[i].min) idx = i;
  }
  const current = LEVELS[idx];
  const next = LEVELS[idx + 1] ?? null;
  const progressPct = next
    ? Math.max(0, Math.min(100, Math.round(((totalPoints - current.min) / (next.min - current.min)) * 100)))
    : 100;
  return { tier: current.tier, title: current.title, minPoints: current.min, nextMin: next?.min ?? null, progressPct };
};

/* ----------------------------- activity / points ----------------------------- */

/**
 * Record a single activity event and grant its points. Idempotent via the
 * (user, eventKey) unique index — replaying the same event never double-counts.
 */
export async function awardActivity({ userId, type, points = 0, eventKey, skill = '', durationMinutes = 0, role = null, meta = {} }) {
  const existing = await ActivityLog.findOne({ user: userId, eventKey });
  if (existing) return { awarded: false, event: existing };

  const event = await ActivityLog.create({
    user: userId,
    type,
    points,
    role,
    skill,
    durationMinutes,
    meta,
    eventKey,
  });

  if (points > 0) {
    await Gamification.findOneAndUpdate(
      { user: userId },
      { $inc: { totalPoints: points }, $set: { lastActivityAt: new Date() } },
      { upsert: true, new: true }
    );
  }

  return { awarded: true, event };
}

/* -------------------------------- streaks -------------------------------- */

export async function streaks(userId) {
  const logs = await ActivityLog.find({ user: userId }).select('createdAt').lean();

  const days = [...new Set(logs.map((l) => dayKey(l.createdAt)))];

  let current = 0;
  if (days.length) {
    let cursor = new Date();
    if (!days.includes(dayKey(cursor))) cursor = new Date(cursor.getTime() - dayMs);
    while (days.includes(dayKey(cursor))) {
      current += 1;
      cursor = new Date(cursor.getTime() - dayMs);
    }
  }

  let best = 0;
  const sortedDays = [...days].sort();
  let run = 0;
  let prevKey = null;
  for (const key of sortedDays) {
    run = prevKey && dayKey(new Date(prevKey).getTime() + dayMs) === key ? run + 1 : 1;
    best = Math.max(best, run);
    prevKey = key;
  }

  return { current, best };
}

/* -------------------------------- badges -------------------------------- */

/**
 * Evaluate badge conditions for a user and unlock any that are now satisfied.
 * Cheap enough to run on every gamification read (lazy unlock).
 */
export async function evaluateBadges(userId) {
  const logs = await ActivityLog.find({ user: userId }).select('type meta').lean();

  let gam = await Gamification.findOne({ user: userId });

  if (!gam && logs.length) {
    gam = await Gamification.findOneAndUpdate(
      { user: userId },
      { $setOnInsert: { user: userId, totalPoints: 0, badges: [] } },
      { upsert: true, new: true }
    );
  }

  const unlocked = new Set((gam?.badges ?? []).map((b) => b.code));

  const verifications = new Set();
  let teachingSessions = 0;
  let connections = 0;
  let hasExpertVerification = false;

  for (const log of logs) {
    if (log.type === 'verification_completed') {
      verifications.add(log.meta?.verificationId ?? log._id);
      if (log.meta?.level === 'Expert' || log.meta?.score >= 80) hasExpertVerification = true;
    } else if (log.type === 'session_teaching') {
      teachingSessions += 1;
    } else if (log.type === 'session_accepted') {
      connections += 1;
    }
  }

  const { best } = await streaks(userId);

  const state = {
    bestStreak: best,
    verifications: verifications.size,
    teachingSessions,
    connections,
    hasExpertVerification,
  };

  const newlyUnlocked = [];
  if (gam) {
    for (const def of BADGE_CATALOG) {
      if (unlocked.has(def.code)) continue;
      if (BADGE_DEFS[def.code].evaluate(state)) {
        gam.badges.push({ code: def.code, unlockedAt: new Date() });
        unlocked.add(def.code);
        newlyUnlocked.push(def.code);
      }
    }
  }

  if (newlyUnlocked.length) {
    await Gamification.updateOne({ user: userId }, { $set: { badges: gam.badges } });
  }

  return { newlyUnlocked, unlocked: [...unlocked] };
}

/* ------------------------------- leaderboard ------------------------------- */

export async function leaderboard(limit = 20) {
  const safeLimit = Math.max(1, Math.min(100, Math.floor(Number(limit) || 20)));

  const docs = await Gamification.find({ totalPoints: { $gt: 0 } })
    .sort({ totalPoints: -1, updatedAt: 1 })
    .limit(safeLimit)
    .select('totalPoints badges')
    .populate('user', 'name profilePicture location')
    .lean();

  return docs
    .filter((doc) => doc.user)
    .map((doc, i) => ({
      rank: i + 1,
      id: String(doc.user._id),
      name: doc.user.name ?? 'Unknown',
      profilePicture: doc.user.profilePicture ?? '',
      location: doc.user.location ?? '',
      points: doc.totalPoints,
      badges: (doc.badges ?? []).length,
    }));
}

export async function rankOf(userId) {
  const gam = await Gamification.findOne({ user: userId }).select('totalPoints').lean();
  if (!gam || gam.totalPoints <= 0) return null;
  const ahead = await Gamification.countDocuments({ totalPoints: { $gt: gam.totalPoints } });
  const total = await Gamification.countDocuments({ totalPoints: { $gt: 0 } });
  return { position: ahead + 1, total };
}

/* ------------------------------- profile view ------------------------------- */

export async function getGamification(userId) {
  const [gam, streaksResult, rank] = await Promise.all([
    Gamification.findOne({ user: userId }),
    streaks(userId),
    rankOf(userId),
  ]);

  const points = gam?.totalPoints ?? 0;
  const unlocked = new Set((gam?.badges ?? []).map((b) => b.code));
  const unlockedAtByCode = Object.fromEntries((gam?.badges ?? []).map((b) => [b.code, b.unlockedAt]));

  return {
    points,
    level: levelInfo(points),
    streak: streaksResult,
    rank,
    badges: BADGE_CATALOG.map((badge) => ({
      ...badge,
      unlocked: unlocked.has(badge.code),
      unlockedAt: unlockedAtByCode[badge.code] ?? null,
    })),
  };
}

export const requireGoalPayload = (body) => {
  const goalKey = typeof body?.goalKey === 'string' ? body.goalKey.trim() : '';
  if (!goalKey || goalKey.length > 80) {
    throw new AppError('A goal key is required (max 80 characters).', 400);
  }
  const label = typeof body?.label === 'string' ? body.label.trim() : goalKey;
  return { goalKey, label };
};