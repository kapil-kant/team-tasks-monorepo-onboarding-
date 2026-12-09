import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { createReleaseSchema, listReleasesQuerySchema, updateReleaseSchema } from './releases.schema';
import * as releasesService from './releases.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listReleasesQuerySchema.parse(req.query);
  sendPage(res, await releasesService.listReleases(req.params.projectId, query));
}

export async function getOne(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await releasesService.getRelease(req.params.id));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createReleaseSchema.parse(req.body);
  sendOk(res, await releasesService.createRelease(req.params.projectId, req.user!, input), 201);
}

export async function update(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = updateReleaseSchema.parse(req.body);
  sendOk(res, await releasesService.updateRelease(req.params.id, req.user!, input));
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await releasesService.deleteRelease(req.params.id, req.user!));
}
