import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  createSession,
  getSessions,
  getSessionById,
  updateSession,
  retrySessionMeeting,
  deleteSession,
} from '../controllers/sessionController.js';

const router = Router();

router.get('/', protect, getSessions);
router.get('/:id', protect, getSessionById);
router.post('/', protect, createSession);
router.post('/:id/meeting', protect, retrySessionMeeting);
router.patch('/:id', protect, updateSession);
router.delete('/:id', protect, deleteSession);

export default router;
