import {Router} from 'express';
import authMiddleware from '../middleware/authMiddleware.js';
import { requireWorkspaceRole } from '../middleware/roleMiddleware.js';
import { workspaceActivity } from '../controllers/activityController.js';

const router=Router();
router.get('/workspaces/:workspaceId/activity',authMiddleware,requireWorkspaceRole(),workspaceActivity);
export default router;