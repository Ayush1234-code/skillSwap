import mongoose from 'mongoose';
import asyncHandler from '../utils/asyncHandler.js';
import { AppError } from '../utils/errors.js';
import SkillVerification, {
  scoreToLevel,
  VERIFICATION_STATUSES,
} from '../models/SkillVerification.js';
import User, { EXPERIENCE_LEVELS } from '../models/User.js';
import {
  difficultyForLevel,
  generateVerification,
  evaluateVerification,
  TIME_LIMIT_SECONDS,
  GRACE_SECONDS,
  MAX_SCORE,
} from '../services/verificationService.js';
import { awardActivity, evaluateBadges, POINT_RULES } from '../services/gamificationService.js';

const PUBLIC_QUESTION = ({ id, type, question, choices }) =>
  type === 'multiple_choice' ? { id, type, question, choices: choices ?? [] } : { id, type, question };

const RESULT_QUESTION = ({ id, type, question, choices, userAnswer, isCorrect, points }) => ({
  id,
  type,
  question,
  choices: type === 'multiple_choice' ? (choices ?? []) : undefined,
  userAnswer: userAnswer ?? '',
  isCorrect: type === 'multiple_choice' ? Boolean(isCorrect) : false,
  points,
});

const summaryJson = (doc) => ({
  id: String(doc._id),
  skill: doc.skill,
  claimedLevel: doc.claimedLevel,
  difficulty: doc.difficulty,
  status: doc.status,
  score: doc.score,
  level: doc.level,
  verifiedAt: doc.verifiedAt,
  createdAt: doc.createdAt,
  timeLimitSeconds: doc.timeLimitSeconds,
  startedAt: doc.startedAt,
});

const isOwner = (doc, userId) => String(doc.user?._id ?? doc.user) === String(userId);

const assertSkillInput = (body) => {
  const skill = typeof body?.skill === 'string' ? body.skill.trim() : '';
  if (!skill) throw new AppError('Skill is required.', 400);
  if (skill.length > 80) throw new AppError('Skill must be at most 80 characters.', 400);

  const claimedLevel = body?.claimedLevel;
  if (!EXPERIENCE_LEVELS.includes(claimedLevel)) {
    throw new AppError(`claimedLevel must be one of: ${EXPERIENCE_LEVELS.join(', ')}.`, 400);
  }

  return { skill, claimedLevel, difficulty: difficultyForLevel(claimedLevel) };
};

const normalizeSkill = (name = '') => String(name).trim().toLowerCase();

const escapeRegExp = (value = '') => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Denormalize a completed verification onto the user's skill subdocuments
 * (skillsToTeach / skillsToLearn). Only upgrades: a later, lower score never
 * downgrades a previously verified badge. Users who never listed the skill are
 * left untouched.
 */
const syncUserVerifiedSkill = async (userId, verification) => {
  const patch = {
    verified: true,
    verificationLevel: verification.level,
    verificationScore: verification.score,
    verifiedAt: verification.verifiedAt || new Date(),
  };

  const user = await User.findById(userId).select('skillsToTeach skillsToLearn');
  if (!user) return;

  let changed = false;
  for (const field of ['skillsToTeach', 'skillsToLearn']) {
    const list = user[field] ?? [];
    const idx = list.findIndex((s) => normalizeSkill(s?.name) === normalizeSkill(verification.skill));
    if (idx === -1) continue;
    const current = list[idx] ?? {};
    if (current.verified && (current.verificationScore ?? -1) >= patch.verificationScore) continue;
    user[field][idx] = { ...current, ...patch };
    changed = true;
  }

  if (changed) await user.save();
};

/**
 * GET /api/verifications/me?skill=
 * The current user's verifications, newest first.
 */
const getMyVerifications = asyncHandler(async (req, res) => {
  const query = { user: req.user._id };
  if (req.query.skill) query.skill = String(req.query.skill).trim();

  const docs = await SkillVerification.find(query).sort({ createdAt: -1 });

  return res.json({
    success: true,
    data: docs.map((doc) =>
      doc.status === 'COMPLETED'
        ? summaryJson(doc)
        : { ...summaryJson(doc), questionsInProgress: doc.questions.length }
    ),
  });
});

/**
 * GET /api/verifications/me/badges
 * One badge per verified skill: the highest-scoring COMPLETED attempt, with
 * newer attempts winning ties. Lightweight projection for profile/skill UIs.
 */
const getMyBadges = asyncHandler(async (req, res) => {
  const docs = await SkillVerification.find({ user: req.user._id, status: 'COMPLETED' })
    .sort({ verifiedAt: -1 })
    .select('skill claimedLevel difficulty score level verifiedAt');

  const bestBySkill = new Map();
  for (const doc of docs) {
    const key = normalizeSkill(doc.skill);
    const current = bestBySkill.get(key);
    const betterScore = !current || doc.score > current.score;
    const tieButNewer =
      current && doc.score === current.score && new Date(doc.verifiedAt) > new Date(current.verifiedAt);
    if (betterScore || tieButNewer) {
      bestBySkill.set(key, publicSummaryJson(doc));
    }
  }

  return res.json({ success: true, data: [...bestBySkill.values()] });
});

/**
 * GET /api/verifications/user/:userId
 * Public proof of another user's verified skills (completed only).
 */
const getUserVerifications = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  if (!mongoose.isValidObjectId(userId)) {
    throw new AppError('Invalid user id.', 400);
  }

  const docs = await SkillVerification.find({
    user: userId,
    status: 'COMPLETED',
  })
    .sort({ verifiedAt: -1 })
    .select('skill claimedLevel difficulty score level verifiedAt');

  return res.json({
    success: true,
    data: docs.map(publicSummaryJson),
  });
});

const publicSummaryJson = (doc) => ({
  id: String(doc._id),
  skill: doc.skill,
  claimedLevel: doc.claimedLevel,
  difficulty: doc.difficulty,
  score: doc.score,
  level: doc.level,
  verifiedAt: doc.verifiedAt,
});

/**
 * GET /api/verifications/:id
 * Owner only. Completed attempts include per-question results + AI feedback,
 * but NEVER expose correct answers or reference model answers.
 */
const getVerificationById = asyncHandler(async (req, res) => {
  const me = req.user._id;
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError('Invalid verification id.', 400);
  }

  const doc = await SkillVerification.findById(req.params.id);
  if (!doc) throw new AppError('Verification not found.', 404);
  if (!isOwner(doc, me)) throw new AppError('You do not have access to this verification.', 403);

  const base = summaryJson(doc);

  if (doc.status === 'COMPLETED') {
    return res.json({
      success: true,
      data: {
        ...base,
        score: doc.score,
        level: doc.level,
        earnedScore: doc.earnedScore,
        maxScore: doc.maxScore,
        mcqScore: doc.mcqScore,
        practicalScore: doc.practicalScore,
        feedback: doc.feedback,
        timeSpentSeconds: doc.timeSpentSeconds,
        questions: doc.questions.map(RESULT_QUESTION),
      },
    });
  }

  return res.json({
    success: true,
    data: {
      ...base,
      timeLimitSeconds: doc.timeLimitSeconds,
      startedAt: doc.startedAt,
      questions: doc.questions.map(PUBLIC_QUESTION),
    },
  });
});

/**
 * POST /api/verifications/start
 * Generates a question set for { skill, claimedLevel }. Difficulty is always
 * derived server-side from the claimed level — the client cannot pick it.
 */
const startVerification = asyncHandler(async (req, res) => {
  const me = req.user._id;
  const { skill, claimedLevel, difficulty } = assertSkillInput(req.body);

  const active = await SkillVerification.findOne({
    user: me,
    status: 'IN_PROGRESS',
    skill: { $regex: `^${escapeRegExp(skill)}$`, $options: 'i' },
  });
  if (active) {
    throw new AppError('You already have a verification in progress for this skill. Finish or let it expire before starting a new one.', 409);
  }

  const questions = await generateVerification({ skill, claimedLevel, difficulty });

  const mcqCount = questions.filter((q) => q.type === 'multiple_choice').length;
  const practicalCount = questions.length - mcqCount;
  if (mcqCount < 1) throw new AppError('Question generation failed: no multiple choice questions.', 502);
  if (practicalCount < 1) throw new AppError('Question generation failed: no practical questions.', 502);

  await SkillVerification.updateMany(
    { user: me, status: 'IN_PROGRESS' },
    { $set: { status: 'EXPIRED' } }
  );

  const doc = await SkillVerification.create({
    user: me,
    skill,
    claimedLevel,
    difficulty,
    status: 'IN_PROGRESS',
    questions,
    timeLimitSeconds: TIME_LIMIT_SECONDS,
    startedAt: new Date(),
  });

  return res.status(201).json({
    success: true,
    data: {
      id: String(doc._id),
      skill: doc.skill,
      claimedLevel: doc.claimedLevel,
      difficulty: doc.difficulty,
      status: doc.status,
      mcqCount,
      practicalCount,
      timeLimitSeconds: doc.timeLimitSeconds,
      startedAt: doc.startedAt,
      questions: doc.questions.map(PUBLIC_QUESTION),
    },
  });
});

/**
 * POST /api/verifications/:id/submit
 * Accepts ONLY answers. Score, level and feedback are computed server-side,
 * so manual score injection is impossible.
 */
const submitVerification = asyncHandler(async (req, res) => {
  const me = req.user._id;
  if (!mongoose.isValidObjectId(req.params.id)) {
    throw new AppError('Invalid verification id.', 400);
  }

  const doc = await SkillVerification.findById(req.params.id);
  if (!doc) throw new AppError('Verification not found.', 404);
  if (!isOwner(doc, me)) throw new AppError('You do not have access to this verification.', 403);

  if (doc.status !== 'IN_PROGRESS') {
    throw new AppError(doc.status === 'COMPLETED' ? 'This attempt was already submitted.' : 'This attempt expired.', 409);
  }

  const elapsed = Math.floor((Date.now() - new Date(doc.startedAt).getTime()) / 1000);
  if (elapsed > doc.timeLimitSeconds + GRACE_SECONDS) {
    doc.status = 'EXPIRED';
    await doc.save();
    throw new AppError('Time is up — this attempt expired. Start a new one.', 410);
  }

  // Only answers are ever read from the body. score, level, mcqScore, feedback,
  // etc. are computed server-side below (evaluateVerification reads the stored
  // reference answers), so a client cannot inject or tamper with its own score.
  const rawAnswers = Array.isArray(req.body?.answers) ? req.body.answers : [];
  if (rawAnswers.length > doc.questions.length) {
    throw new AppError('More answers submitted than questions.', 400);
  }

  const answers = new Map();
  const answered = new Set();
  for (const entry of rawAnswers) {
    if (!entry || typeof entry !== 'object') throw new AppError('Each answer must be an object.', 400);
    const { questionId, answer } = entry;
    if (typeof questionId !== 'string' || answered.has(questionId)) {
      throw new AppError('Each answer must reference a unique question.', 400);
    }
    answered.add(questionId);
    answers.set(questionId, answer);
  }

  const questionById = new Map(doc.questions.map((q) => [q.id, q]));

  const normalized = new Map();
  for (const [questionId, raw] of answers) {
    const q = questionById.get(questionId);
    if (!q) throw new AppError('Answer references an unknown question.', 400);

    if (q.type === 'multiple_choice') {
      const num = Number(raw);
      if (!Number.isInteger(num) || num < 0 || num >= (q.choices?.length ?? 0)) {
        throw new AppError('Multiple choice answers must be a valid option index.', 400);
      }
      normalized.set(questionId, num);
    } else {
      const text = typeof raw === 'string' ? raw.trim() : '';
      if (text.length > 2000) throw new AppError('Practical answers must be at most 2000 characters.', 400);
      normalized.set(questionId, text);
    }
  }

  const evaluated = await evaluateVerification(doc, normalized);

  doc.earnedScore = evaluated.earnedScore;
  doc.score = evaluated.score;
  doc.level = evaluated.level;
  doc.mcqScore = evaluated.mcqScore;
  doc.practicalScore = evaluated.practicalScore;
  doc.feedback = evaluated.feedback.slice(0, 1500);
  doc.status = 'COMPLETED';
  doc.submittedAt = new Date();
  doc.verifiedAt = evaluated.verifiedAt;
  doc.timeSpentSeconds = Math.min(elapsed, doc.timeLimitSeconds + GRACE_SECONDS);

  await doc.save();
  await syncUserVerifiedSkill(me, doc);

  await awardActivity({
    userId: me,
    type: 'verification_completed',
    points: POINT_RULES.verification_completed,
    eventKey: `verification:${String(doc._id)}`,
    skill: doc.skill,
    durationMinutes: doc.timeSpentSeconds / 60,
    role: null,
    meta: {
      verificationId: String(doc._id),
      level: doc.level,
      score: doc.score,
      claimedLevel: doc.claimedLevel,
    },
  });
  await evaluateBadges(me);

  return res.json({
    success: true,
    data: {
      id: String(doc._id),
      skill: doc.skill,
      claimedLevel: doc.claimedLevel,
      difficulty: doc.difficulty,
      status: doc.status,
      score: doc.score,
      level: doc.level,
      maxScore: doc.maxScore,
      earnedScore: doc.earnedScore,
      mcqScore: doc.mcqScore,
      practicalScore: doc.practicalScore,
      feedback: doc.feedback,
      timeSpentSeconds: doc.timeSpentSeconds,
      verifiedAt: doc.verifiedAt,
      questions: doc.questions.map(RESULT_QUESTION),
    },
  });
});

export {
  startVerification,
  getMyVerifications,
  getMyBadges,
  getUserVerifications,
  getVerificationById,
  submitVerification,
};