import asyncHandler from '../utils/asyncHandler.js';
import { getDashboard, getDashboardShell } from '../services/dashboardService.js';

/**
 * GET /api/dashboard
 * Everything the dashboard renders, computed server-side from real activity:
 * stat cards, AI welcome + insights, smart matches, today's plan, weekly and
 * monthly charts, recent activity and current gamification state. A brand-new
 * user gets real zeros — never sample data.
 */
const getDashboardHandler = asyncHandler(async (req, res) => {
  const data = await getDashboard(req.user._id);
  return res.json({ success: true, data });
});

/**
 * GET /api/dashboard/shell
 * Lightweight headers data shown on every page: level chip + nav badges
 * (unread messages, unlocked achievements).
 */
const getDashboardShellHandler = asyncHandler(async (req, res) => {
  const data = await getDashboardShell(req.user._id);
  return res.json({ success: true, data });
});

export { getDashboardHandler, getDashboardShellHandler };