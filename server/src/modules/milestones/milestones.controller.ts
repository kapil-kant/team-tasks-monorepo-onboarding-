import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { createMilestoneSchema, listMilestonesQuerySchema, updateMilestoneSchema } from './milestones.schema';
import * as milestonesService from './milestones.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listMilestonesQuerySchema.parse(req.query);
  sendPage(res, await milestonesService.listMilestones(req.params.projectId, query));
}

export async function getOne(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await milestonesService.getMilestone(req.params.id));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createMilestoneSchema.parse(req.body);
  sendOk(res, await milestonesService.createMilestone(req.params.projectId, req.user!, input), 201);
}

export async function update(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = updateMilestoneSchema.parse(req.body);
  sendOk(res, await milestonesService.updateMilestone(req.params.id, req.user!, input));
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await milestonesService.deleteMilestone(req.params.id, req.user!));
}
