import { Router } from 'express';
import { authenticate } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as checklistItemsController from './checklist-items.controller';

export const checklistItemsRouter = Router();

checklistItemsRouter.use(authenticate);
checklistItemsRouter.get('/projects/:projectId/checklist-items', asyncHandler(checklistItemsController.list));
checklistItemsRouter.post('/projects/:projectId/checklist-items', asyncHandler(checklistItemsController.create));
checklistItemsRouter.get('/checklist-items/:id', asyncHandler(checklistItemsController.getOne));
checklistItemsRouter.patch('/checklist-items/:id', asyncHandler(checklistItemsController.update));
checklistItemsRouter.delete('/checklist-items/:id', asyncHandler(checklistItemsController.remove));
