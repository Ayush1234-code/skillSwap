import { Router } from 'express';
import { signup, login, getMe, updateOnboarding, requestPasswordReset, resetPassword } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { passwordResetLimiter } from '../middleware/rateLimitMiddleware.js';

const router = Router();

router.post('/signup', signup);
router.post('/login', login);
router.post('/forgot-password', passwordResetLimiter, requestPasswordReset);
router.post('/reset-password/:token', resetPassword);
router.get('/me', protect, getMe);
router.put('/onboarding', protect, updateOnboarding);

export default router;
