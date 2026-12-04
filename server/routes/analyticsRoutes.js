import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { getAnalyticsSummaryHandler } from '../controllers/analyticsController.js';

const router = Router();

router.use(protect);

router.get('/summary', getAnalyticsSummaryHandler);

export default router;