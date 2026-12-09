import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { createCommentSchema, listCommentsQuerySchema } from './comments.schema';
import * as commentsService from './comments.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listCommentsQuerySchema.parse(req.query);
  sendPage(res, await commentsService.listComments(req.params.taskId, query));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createCommentSchema.parse(req.body);
  sendOk(res, await commentsService.createComment(req.params.taskId, req.user!.userId, input), 201);
}
