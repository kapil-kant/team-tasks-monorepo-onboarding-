import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { createSkillSchema, listSkillsQuerySchema, updateSkillSchema } from './skills.schema';
import * as skillsService from './skills.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listSkillsQuerySchema.parse(req.query);
  sendPage(res, await skillsService.listSkills(query));
}

export async function getOne(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await skillsService.getSkill(req.params.id));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createSkillSchema.parse(req.body);
  sendOk(res, await skillsService.createSkill(input), 201);
}

export async function update(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = updateSkillSchema.parse(req.body);
  sendOk(res, await skillsService.updateSkill(req.params.id, input));
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await skillsService.deleteSkill(req.params.id));
}
