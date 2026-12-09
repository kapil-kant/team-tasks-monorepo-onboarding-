import { Router } from 'express';
import { authenticate } from '../../common/middleware/auth';
import { asyncHandler } from '../../common/middleware/asyncHandler';
import * as commentsController from './comments.controller';

export const commentsRouter = Router();

commentsRouter.use(authenticate);
commentsRouter.get('/tasks/:taskId/comments', asyncHandler(commentsController.list));
commentsRouter.post('/tasks/:taskId/comments', asyncHandler(commentsController.create));
