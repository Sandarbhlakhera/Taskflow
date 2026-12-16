import {Router} from 'express';
import {authMiddleware} from '../middleware/authMiddleware.js';
import { listNotifiactions, markAllRead, markRead, unreadCount } from '../controllers/notificationController.js';

const router=Router();
router.use(authMiddleware);
router.get('/',listNotifiactions);
router.get('/unread-count',unreadCount);
router.patch('/read-all',markAllRead);
router.patch('/:id/read',markRead);

export default router;