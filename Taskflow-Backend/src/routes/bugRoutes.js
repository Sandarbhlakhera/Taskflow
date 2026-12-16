import {Router} from 'express';
import {authMiddleware} from '../middleware/authMiddleware.js';
import {requireProjectRole,requireWorkspaceRole} from '../middleware/roleMiddleware.js';
import { getBug, listBugs, reportBug, updateBug } from '../controllers/bugController.js';

const router=Router();
router.post('/projects/:id/bugs', authMiddleware, requireProjectRole(), reportBug);
router.get('/workspaces/:workspaceId/bugs', authMiddleware, requireWorkspaceRole(), listBugs);
router.get('/bugs/:id', authMiddleware, getBug);         
router.patch('/bugs/:id', authMiddleware, updateBug);

export default router;