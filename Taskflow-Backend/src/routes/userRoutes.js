import {Router} from 'express';
import {createUser, getUserByEmail, getUserById, setUserStatus, updateUser,uploadAvatar,updateMe} from "../controllers/userController.js";
import authMiddleware from '../middleware/authMiddleware.js';

const router=Router();
router.post('/',createUser);
router.get('/:by-email',getUserByEmail);
router.get('/:id',getUserById);
router.patch('/me', authMiddleware,uploadAvatar, updateMe);
router.patch('/:id',updateUser);
router.patch('/:id/status',setUserStatus);
export default router;