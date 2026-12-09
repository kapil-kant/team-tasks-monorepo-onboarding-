import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, requireRole } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as announcementsController from './announcements.controller';

export const announcementsRouter = Router();

announcementsRouter.use(authenticate);
announcementsRouter.get('/', asyncHandler(announcementsController.list));
announcementsRouter.get('/:id', asyncHandler(announcementsController.getOne));
announcementsRouter.post('/', requireRole(Role.ADMIN), asyncHandler(announcementsController.create));
announcementsRouter.patch('/:id', requireRole(Role.ADMIN), asyncHandler(announcementsController.update));
announcementsRouter.patch('/:id/pin', requireRole(Role.ADMIN), asyncHandler(announcementsController.setPinned));
announcementsRouter.delete('/:id', requireRole(Role.ADMIN), asyncHandler(announcementsController.remove));
