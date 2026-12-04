import asyncHandler from '../utils/asyncHandler.js';
import { rankMatches } from '../utils/matching.js';
import User from '../models/User.js';

const DEFAULT_RESULT_LIMIT = 10;
const MAX_RESULT_LIMIT = 50;
const CANDIDATE_CAP = 100;

/**
 * GET /api/matches?limit=10
 * Rank recommended users by compatibility for mutual skill exchange.
 */
const getMatches = asyncHandler(async (req, res) => {
  const me = req.user;

  const limit = Math.min(Number(req.query.limit) || DEFAULT_RESULT_LIMIT, MAX_RESULT_LIMIT);

  const myTeach = new Set((me.skillsToTeach ?? []).map((s) => s.name));
  const myLearn = new Set((me.skillsToLearn ?? []).map((s) => s.name));

  if (myTeach.size === 0 && myLearn.size === 0) {
    return res.json({ success: true, data: [], meta: { returned: 0, considered: 0, limit } });
  }

  // Pre-filter candidates: only users able to teach a skill we want
  // OR wanting to learn a skill we teach. Uses indexed subdocument fields.
  const candidates = await User.find({
    _id: { $ne: me._id },
    $or: [
      { 'skillsToTeach.name': { $in: [...myLearn] } },
      { 'skillsToLearn.name': { $in: [...myTeach] } },
    ],
  })
    .select('name profilePicture bio location experienceLevel skillsToTeach skillsToLearn careerGoal availability')
    .limit(CANDIDATE_CAP)
    .lean();

  const matches = rankMatches(me, candidates);
  const page = matches.slice(0, limit);

  return res.json({
    success: true,
    data: page,
    meta: { returned: page.length, considered: candidates.length, limit },
  });
});

export { getMatches };