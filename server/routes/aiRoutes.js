import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { aiLimiter } from '../middleware/rateLimitMiddleware.js';
import { analyzeSkills, generateRoadmap, explainMatch } from '../controllers/aiController.js';

const router = Router();

router.use(protect);
router.use(aiLimiter);

router.post('/analyze-skills', analyzeSkills);
router.post('/generate-roadmap', generateRoadmap);
router.post('/explain-match', explainMatch);

export default router;