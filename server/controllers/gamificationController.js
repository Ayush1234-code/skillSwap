import asyncHandler from '../utils/asyncHandler.js';
import {
  awardActivity,
  evaluateBadges,
  getGamification,
  leaderboard,
  POINT_RULES,
  requireGoalPayload,
} from '../services/gamificationService.js';

/**
 * GET /api/gamification/me
 * Points, level, streak, rank and the full badge catalog (with unlock state).
 * Badge evaluation is lazy: reading unlocks anything that is now earned.
 */
const getMyGamification = asyncHandler(async (req, res) => {
  const profile = await getGamification(req.user._id);
  await evaluateBadges(req.user._id);
  const refreshed = await getGamification(req.user._id);

  return res.json({ success: true, data: refreshed });
});

/**
 * GET /api/gamification/leaderboard?limit=20
 * Top point earners. Public rank board for the achievements section.
 */
const getLeaderboard = asyncHandler(async (req, res) => {
  const rows = await leaderboard(req.query.limit);
  return res.json({ success: true, data: rows, meta: { returned: rows.length } });
});

/**
 * POST /api/gamification/complete-goal
 * Award the goal-completion bonus (+20). Idempotent per goalKey, so a goal can
 * only ever be cashed in once.
 */
const completeGoal = asyncHandler(async (req, res) => {
  const me = req.user._id;
  const { goalKey, label } = requireGoalPayload(req.body);

  const result = await awardActivity({
    userId: me,
    type: 'goal_completed',
    points: POINT_RULES.goal_completed,
    eventKey: `goal:${goalKey}`,
    meta: { goalKey, label },
  });

  await evaluateBadges(me);
  const profile = await getGamification(me);

  return res.json({
    success: true,
    data: { points: result.awarded ? POINT_RULES.goal_completed : 0, goalKey, totalPoints: profile.points },
    message: result.awarded ? 'Goal completed — +20 points.' : 'This goal has already been completed.',
  });
});

export { getMyGamification, getLeaderboard, completeGoal };