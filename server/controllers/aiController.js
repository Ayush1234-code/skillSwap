import mongoose from 'mongoose';
import asyncHandler from '../utils/asyncHandler.js';
import { AppError } from '../utils/errors.js';
import User, { EXPERIENCE_LEVELS } from '../models/User.js';
import { scoreMatch } from '../utils/matching.js';
import { completeChatJson } from '../services/openaiService.js';
import {
  sanitizeAnalyzeSkills,
  sanitizeRoadmap,
  sanitizeExplainMatch,
} from '../services/aiOutputValidator.js';
import * as analyzeSkillsPrompt from '../prompts/analyzeSkills.js';
import * as roadmapPrompt from '../prompts/generateRoadmap.js';
import * as explainMatchPrompt from '../prompts/explainMatch.js';

/* ------------------------- input validators -------------------------- */

const toSkillNames = (list) => {
  if (!Array.isArray(list)) return [];
  return list
    .map((s) => (typeof s === 'string' ? s : s?.name))
    .map((name) => String(name).trim())
    .filter(Boolean)
    .slice(0, 20);
};

const validateAnalyzeSkills = (body) => {
  const skills = body?.skills ?? {};

  const teaching = toSkillNames(skills.teaching);
  const learning = toSkillNames(skills.learning);

  if (teaching.length + learning.length === 0) {
    throw new AppError('Provide at least one skill in skills.teaching or skills.learning.', 400);
  }

  let experienceLevel = body?.experienceLevel;
  if (experienceLevel && !EXPERIENCE_LEVELS.includes(experienceLevel)) {
    throw new AppError(`experienceLevel must be one of: ${EXPERIENCE_LEVELS.join(', ')}.`, 400);
  }

  const careerGoal =
    typeof body?.careerGoal === 'string' || !body?.careerGoal
      ? body?.careerGoal ?? ''
      : body.careerGoal;

  return { skills: { teaching, learning }, experienceLevel, careerGoal };
};

const validateRoadmapInput = (body) => {
  const careerGoal = body?.careerGoal;
  if (typeof careerGoal !== 'string' && typeof careerGoal?.label !== 'string') {
    throw new AppError('careerGoal is required (string or object with a label).', 400);
  }

  const currentSkills =
    Array.isArray(body?.currentSkills)
      ? body.currentSkills.map((s) => String(s).trim()).filter(Boolean).slice(0, 30)
      : [];

  const hoursPerWeek = Number(body?.hoursPerWeek);
  if (!Number.isFinite(hoursPerWeek) || hoursPerWeek < 1 || hoursPerWeek > 40) {
    throw new AppError('hoursPerWeek must be a number between 1 and 40.', 400);
  }

  const timelineMonths = Number(body?.timelineMonths);
  if (!Number.isFinite(timelineMonths) || timelineMonths < 1 || timelineMonths > 24) {
    throw new AppError('timelineMonths must be a number between 1 and 24.', 400);
  }

  return { careerGoal, currentSkills, hoursPerWeek, timelineMonths };
};

/* ----------------------------- handlers ------------------------------ */

/**
 * POST /api/ai/analyze-skills
 * Strengths, missing skills, recommended skills, improvement suggestions.
 */
const analyzeSkills = asyncHandler(async (req, res) => {
  const input = validateAnalyzeSkills(req.body);

  const raw = await completeChatJson({
    system: analyzeSkillsPrompt.SYSTEM,
    user: analyzeSkillsPrompt.buildUserPrompt(input),
  });

  return res.json({ success: true, data: sanitizeAnalyzeSkills(raw) });
});

/**
 * POST /api/ai/generate-roadmap
 * Week-by-week personalized learning plan.
 */
const generateRoadmap = asyncHandler(async (req, res) => {
  const input = validateRoadmapInput(req.body);

  const raw = await completeChatJson({
    system: roadmapPrompt.SYSTEM,
    user: roadmapPrompt.buildUserPrompt(input),
    maxTokens: 2200,
  });

  return res.json({ success: true, data: sanitizeRoadmap(raw) });
});

/**
 * POST /api/ai/explain-match
 * The score is recomputed server-side — clients cannot inflate it.
 */
const explainMatch = asyncHandler(async (req, res) => {
  const { matchUserId } = req.body ?? {};

  if (!matchUserId || !mongoose.isValidObjectId(matchUserId)) {
    throw new AppError('matchUserId must be a valid user id.', 400);
  }

  const me = req.user;
  if (String(me._id) === String(matchUserId)) {
    throw new AppError('Cannot explain a match with yourself.', 400);
  }

  const other = await User.findById(matchUserId)
    .select('name profilePicture bio location experienceLevel skillsToTeach skillsToLearn careerGoal availability')
    .lean();

  if (!other) {
    throw new AppError('Match user not found.', 404);
  }

  const scored = scoreMatch(me, other);

  const raw = await completeChatJson({
    system: explainMatchPrompt.SYSTEM,
    user: explainMatchPrompt.buildUserPrompt({ me, other, score: scored }),
  });

  const explanation = sanitizeExplainMatch(raw);

  return res.json({
    success: true,
    data: {
      matchScore: scored.matchScore,
      breakdown: scored.breakdown,
      matchedSkills: scored.matchedSkills,
      ...explanation,
    },
  });
});

export { analyzeSkills, generateRoadmap, explainMatch };