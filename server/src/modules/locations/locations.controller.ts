import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { createLocationSchema, listLocationsQuerySchema, updateLocationSchema } from './locations.schema';
import * as locationsService from './locations.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listLocationsQuerySchema.parse(req.query);
  sendPage(res, await locationsService.listLocations(query));
}

export async function getOne(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await locationsService.getLocation(req.params.id));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createLocationSchema.parse(req.body);
  sendOk(res, await locationsService.createLocation(input), 201);
}

export async function update(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = updateLocationSchema.parse(req.body);
  sendOk(res, await locationsService.updateLocation(req.params.id, input));
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await locationsService.deleteLocation(req.params.id));
}
