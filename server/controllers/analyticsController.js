import asyncHandler from '../utils/asyncHandler.js';
import { getAnalyticsSummary } from '../services/analyticsService.js';

/**
 * GET /api/analytics/summary
 * Learning/teaching hours, completed sessions, skills learned, weekly activity
 * and monthly progress — computed server-side from completed sessions.
 */
const getAnalyticsSummaryHandler = asyncHandler(async (req, res) => {
  const summary = await getAnalyticsSummary(req.user._id);
  return res.json({ success: true, data: summary });
});

export { getAnalyticsSummaryHandler };