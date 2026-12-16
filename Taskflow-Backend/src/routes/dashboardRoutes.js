import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { requireWorkspaceRole, requireProjectRole } from '../middleware/roleMiddleware.js';
import { workspaceDashboard, projectDashboard } from '../controllers/dashboardController.js';

const router = Router();
router.get('/workspaces/:workspaceId/dashboard', authMiddleware, requireWorkspaceRole(), workspaceDashboard);
router.get('/projects/:id/dashboard', authMiddleware, requireProjectRole(), projectDashboard);

export default router;