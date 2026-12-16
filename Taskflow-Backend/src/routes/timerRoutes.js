import {Router} from 'express';
import {authMiddleware} from '../middleware/authMiddleware.js';
import {requireTaskRole, requireWorkspaceRole} from '../middleware/roleMiddleware.js';
import { activeTimers, deleteEntry, editNote, pauseTimer, resumeTimer, startTimer, stopTimer, taskTime, timesheet } from '../controllers/timerController.js';

const router=Router();
router.post('/tasks/:id/timer/start',authMiddleware,requireTaskRole(),startTimer);
router.get('/timers/active',authMiddleware,activeTimers);
router.post('/timers/:entryId/pause',authMiddleware,pauseTimer);
router.post('/timers/:entryId/resume',authMiddleware,resumeTimer);
router.post('/timers/:entryId/stop',authMiddleware,stopTimer);
router.get('/tasks/:id/time',authMiddleware,requireTaskRole(),taskTime);
router.patch('/tasks/:id/time/:entryId',authMiddleware,requireTaskRole(),editNote);
router.delete('/tasks/:id/time/:entryId',authMiddleware,requireTaskRole(),deleteEntry);
router.get('/workspaces/:workspaceId/timesheet',authMiddleware,requireWorkspaceRole(),timesheet);

export default router;