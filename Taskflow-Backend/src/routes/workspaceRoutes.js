import {Router} from 'express';
import {addMember, changeMemberRole, createWorkspace, getWorkspace, listMembers, listOfWorkspaces, removeMember, updateWorkspace} from '../controllers/workspaceController.js';
import {authMiddleware} from '../middleware/authMiddleware.js';
const router=Router();
router.use(authMiddleware);
router.post('/',createWorkspace);
router.get('/',listOfWorkspaces);
router.get('/:id',getWorkspace);
router.patch('/:id',updateWorkspace);
router.get('/:id/members',listMembers);
router.post('/:id',addMember);
router.patch('/:id/members/:userId',changeMemberRole);
router.delete('/:id/members/:userId',removeMember);

export default router;