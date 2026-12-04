import { Router } from 'express';
import { getPublicUserById } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/:id', protect, getPublicUserById);

export default router;