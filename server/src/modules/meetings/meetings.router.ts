import { Router } from 'express';
import { authenticate } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as meetingsController from './meetings.controller';

export const meetingsRouter = Router();

meetingsRouter.use(authenticate);
meetingsRouter.get('/projects/:projectId/meetings', asyncHandler(meetingsController.list));
meetingsRouter.post('/projects/:projectId/meetings', asyncHandler(meetingsController.create));
meetingsRouter.get('/meetings/mine', asyncHandler(meetingsController.listMine));
meetingsRouter.get('/meetings/:id', asyncHandler(meetingsController.getOne));
meetingsRouter.patch('/meetings/:id', asyncHandler(meetingsController.update));
meetingsRouter.delete('/meetings/:id', asyncHandler(meetingsController.remove));
meetingsRouter.post('/meetings/:id/invitations', asyncHandler(meetingsController.invite));
meetingsRouter.delete('/meetings/:id/invitations/:userId', asyncHandler(meetingsController.removeAttendee));
meetingsRouter.put('/meetings/:id/rsvp', asyncHandler(meetingsController.rsvp));
