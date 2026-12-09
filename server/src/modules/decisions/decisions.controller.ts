import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { createDecisionSchema, listDecisionsQuerySchema, updateDecisionSchema } from './decisions.schema';
import * as decisionsService from './decisions.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listDecisionsQuerySchema.parse(req.query);
  sendPage(res, await decisionsService.listDecisions(req.params.projectId, query));
}

export async function getOne(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await decisionsService.getDecision(req.params.id));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createDecisionSchema.parse(req.body);
  sendOk(res, await decisionsService.createDecision(req.params.projectId, req.user!, input), 201);
}

export async function update(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = updateDecisionSchema.parse(req.body);
  sendOk(res, await decisionsService.updateDecision(req.params.id, req.user!, input));
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await decisionsService.deleteDecision(req.params.id, req.user!));
}
