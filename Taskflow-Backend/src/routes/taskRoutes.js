import {Router} from 'express';
import {authMiddleware} from '../middleware/authMiddleware.js';
import { requireProjectRole, requireTaskRole } from '../middleware/roleMiddleware.js';
import { archiveTask, createTask, getTask, listActivity, listTasks, moveTask, unarchiveTask, updateTask } from '../controllers/taskController.js';
const router=Router();
router.post('/projects/:id/tasks',authMiddleware,requireProjectRole('MANAGER'),createTask);
router.get('/projects/:id/tasks',authMiddleware,requireProjectRole(),listTasks);
router.get('/tasks/:id',authMiddleware,requireTaskRole(),getTask);
router.patch('/tasks/:id',authMiddleware,requireTaskRole('MANAGER'),updateTask);
router.patch('/tasks/:id/status',authMiddleware,requireTaskRole(),moveTask);
router.patch('/tasks/:id/archive',authMiddleware,requireTaskRole('MANAGER'),archiveTask);
router.patch('/tasks/:id/unarchive',authMiddleware,requireTaskRole('MANAGER'),unarchiveTask);
router.get('/tasks/:id/activity',authMiddleware,requireTaskRole(),listActivity);

export default router;