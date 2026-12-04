import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { getConversations, getMessagesWithUser } from '../controllers/messageController.js';

const router = Router();

router.get('/conversations', protect, getConversations);
router.get('/:userId', protect, getMessagesWithUser);

export default router;