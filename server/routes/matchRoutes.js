import { Router } from 'express';
import { getMatches } from '../controllers/matchController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', protect, getMatches);

export default router;