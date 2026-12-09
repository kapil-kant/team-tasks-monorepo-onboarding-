import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { createRiskSchema, listRisksQuerySchema, updateRiskSchema } from './risks.schema';
import * as risksService from './risks.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listRisksQuerySchema.parse(req.query);
  sendPage(res, await risksService.listRisks(req.params.projectId, query));
}

export async function getOne(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await risksService.getRisk(req.params.id));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createRiskSchema.parse(req.body);
  sendOk(res, await risksService.createRisk(req.params.projectId, req.user!, input), 201);
}

export async function update(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = updateRiskSchema.parse(req.body);
  sendOk(res, await risksService.updateRisk(req.params.id, req.user!, input));
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await risksService.deleteRisk(req.params.id, req.user!));
}
