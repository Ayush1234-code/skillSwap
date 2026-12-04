import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { getMyGamification, getLeaderboard, completeGoal } from '../controllers/gamificationController.js';

const router = Router();

router.use(protect);

router.get('/me', getMyGamification);
router.get('/leaderboard', getLeaderboard);
router.post('/complete-goal', completeGoal);

export default router;