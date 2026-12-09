import { Request, Response } from 'express';
import { sendOk } from '../../common/http/response';
import { createProjectSchema } from './projects.schema';
import * as projectsService from './projects.service';

export async function list(_req: Request, res: Response): Promise<void> {
  sendOk(res, await projectsService.listProjects());
}

export async function getOne(req: Request, res: Response): Promise<void> {
  sendOk(res, await projectsService.getProject(req.params.id));
}

export async function create(req: Request, res: Response): Promise<void> {
  const input = createProjectSchema.parse(req.body);
  sendOk(res, await projectsService.createProject(input), 201);
}
