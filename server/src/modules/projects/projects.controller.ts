import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { createProjectSchema, listProjectsQuerySchema } from './projects.schema';
import * as projectsService from './projects.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listProjectsQuerySchema.parse(req.query);
  sendPage(res, await projectsService.listProjects(query));
}

export async function getOne(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await projectsService.getProject(req.params.id));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createProjectSchema.parse(req.body);
  sendOk(res, await projectsService.createProject(input), 201);
}
