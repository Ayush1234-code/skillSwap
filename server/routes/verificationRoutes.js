import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { aiLimiter } from '../middleware/rateLimitMiddleware.js';
import {
  startVerification,
  getMyVerifications,
  getMyBadges,
  getUserVerifications,
  getVerificationById,
  submitVerification,
} from '../controllers/verificationController.js';

const router = Router();

router.use(protect);
router.use(aiLimiter);

router.get('/me/badges', getMyBadges);
router.get('/me', getMyVerifications);
router.get('/user/:userId', getUserVerifications);
router.get('/:id', getVerificationById);
router.post('/start', startVerification);
router.post('/:id/submit', submitVerification);

export default router;