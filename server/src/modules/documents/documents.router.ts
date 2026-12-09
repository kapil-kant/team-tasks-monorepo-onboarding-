import { Router } from 'express';
import { authenticate } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as documentsController from './documents.controller';

export const documentsRouter = Router();

documentsRouter.use(authenticate);
documentsRouter.get('/projects/:projectId/documents', asyncHandler(documentsController.list));
documentsRouter.post('/projects/:projectId/documents', asyncHandler(documentsController.create));
documentsRouter.get('/documents/:id', asyncHandler(documentsController.getOne));
documentsRouter.patch('/documents/:id', asyncHandler(documentsController.update));
documentsRouter.delete('/documents/:id', asyncHandler(documentsController.remove));
