import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { createLeaveRequestSchema, leaveDecisionSchema, listLeaveRequestsQuerySchema } from './leave.schema';
import * as leaveService from './leave.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listLeaveRequestsQuerySchema.parse(req.query);
  sendPage(res, await leaveService.listMyLeaveRequests(req.user!.userId, query));
}

export async function balance(req: AuthenticatedRequest, res: Response): Promise<void> {
  const year = Number(req.query.year ?? new Date().getUTCFullYear());
  const parsedYear = Number.isInteger(year) && year >= 2000 && year <= 2100 ? year : new Date().getUTCFullYear();
  sendOk(res, await leaveService.getLeaveBalance(req.user!.userId, parsedYear));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createLeaveRequestSchema.parse(req.body);
  sendOk(res, await leaveService.createLeaveRequest(req.user!.userId, input), 201);
}

export async function cancel(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await leaveService.cancelLeaveRequest(req.params.leaveId, req.user!));
}

export async function listPending(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listLeaveRequestsQuerySchema.parse(req.query);
  sendPage(res, await leaveService.listPendingLeaveRequests(query));
}

export async function decide(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = leaveDecisionSchema.parse(req.body);
  sendOk(res, await leaveService.decideLeaveRequest(req.params.leaveId, req.user!, input));
}
