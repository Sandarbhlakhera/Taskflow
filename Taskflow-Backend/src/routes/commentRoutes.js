import {Router} from 'express';
import {authMiddleware} from '../middleware/authMiddleware.js';
import {requireTaskRole} from '../middleware/roleMiddleware.js';
import { addComment, deleteComment, editComment, listComments } from '../controllers/commentController.js';

const router=Router();
router.get('/tasks/:id/comments',authMiddleware,requireTaskRole(),listComments);
router.post('/tasks/:id/comments',authMiddleware,requireTaskRole(),addComment);
router.patch('/tasks/:id/comments/:commentId',authMiddleware,requireTaskRole(),editComment);
router.delete('/tasks/:id/comments/:commentId',authMiddleware,requireTaskRole(),deleteComment);

export default router;