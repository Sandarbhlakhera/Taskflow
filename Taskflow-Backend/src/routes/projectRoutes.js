import {Router} from 'express';
import {authMiddleware} from '../middleware/authMiddleware.js';
import { requireProjectRole, requireWorkspaceRole } from '../middleware/roleMiddleware.js';
import { addMember, archiveProject, changeManager, createProject,getArchivedProjects,getProject,listMembers,listProjects, removeMember, unarchiveProject, updateProject } from '../controllers/projectController.js';
const router=Router();

router.post('/workspaces/:workspaceId/projects',authMiddleware,requireWorkspaceRole('ADMIN'),createProject);
router.get('/workspaces/:workspaceId/projects',authMiddleware,requireWorkspaceRole(),listProjects);
router.get('/projects/:id',authMiddleware,requireProjectRole(),getProject);
router.patch('/projects/:id',authMiddleware,requireProjectRole('MANAGER'),updateProject);
router.patch('/projects/:id/archive',authMiddleware,requireProjectRole('MANAGER'),archiveProject);
router.patch('/projects/:id/unarchive',authMiddleware,requireProjectRole('MANAGER'),unarchiveProject);
router.get('/projects/:id/members',authMiddleware,requireProjectRole(),listMembers);
router.post('/projects/:id/members',authMiddleware,requireProjectRole('MANAGER'),addMember);
router.delete('/projects/:id/members/:userId',authMiddleware,requireProjectRole('MANAGER'),removeMember);
router.put('/projects/:id/manager',authMiddleware,requireProjectRole('MANAGER'),changeManager);
router.get('/workspaces/:workspaceId/projects/archived',authMiddleware,requireWorkspaceRole('ADMIN'),getArchivedProjects);

export default router;