import { Response } from 'express';
import { sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { listUsersQuerySchema } from './users.schema';
import * as usersService from './users.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listUsersQuerySchema.parse(req.query);
  sendPage(res, await usersService.listUsers(query));
}
