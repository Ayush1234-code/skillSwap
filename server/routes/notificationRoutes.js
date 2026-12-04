import { Router } from 'express';
import { getNotifications, markRead, markAllRead, sendConnect } from '../controllers/notificationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getNotifications);
router.put('/read-all', markAllRead);
router.post('/connect', sendConnect);
router.put('/:id/read', markRead);

export default router;