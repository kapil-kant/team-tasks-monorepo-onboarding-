import { Role } from '@prisma/client';
import { Router } from 'express';
import { authenticate, requireRole } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as holidaysController from './holidays.controller';

export const holidaysRouter = Router();

holidaysRouter.use(authenticate);
holidaysRouter.get('/', asyncHandler(holidaysController.list));
holidaysRouter.post('/', requireRole(Role.ADMIN), asyncHandler(holidaysController.create));
holidaysRouter.delete('/:holidayId', requireRole(Role.ADMIN), asyncHandler(holidaysController.remove));
