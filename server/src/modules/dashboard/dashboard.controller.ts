import { Response } from 'express';
import { sendOk } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import * as dashboardService from './dashboard.service';

export async function summary(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await dashboardService.getSummary(req.user!.userId, req.user!.role));
}
