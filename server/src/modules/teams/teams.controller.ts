import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { createTeamSchema, listTeamsQuerySchema, updateTeamSchema } from './teams.schema';
import * as teamsService from './teams.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listTeamsQuerySchema.parse(req.query);
  sendPage(res, await teamsService.listTeams(query));
}

export async function getOne(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await teamsService.getTeam(req.params.id));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createTeamSchema.parse(req.body);
  sendOk(res, await teamsService.createTeam(input), 201);
}

export async function update(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = updateTeamSchema.parse(req.body);
  sendOk(res, await teamsService.updateTeam(req.params.id, input));
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await teamsService.deleteTeam(req.params.id));
}
