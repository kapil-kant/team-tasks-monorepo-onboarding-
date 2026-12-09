import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { createVendorSchema, listVendorsQuerySchema, updateVendorSchema } from './vendors.schema';
import * as vendorsService from './vendors.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listVendorsQuerySchema.parse(req.query);
  sendPage(res, await vendorsService.listVendors(query));
}

export async function getOne(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await vendorsService.getVendor(req.params.id));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createVendorSchema.parse(req.body);
  sendOk(res, await vendorsService.createVendor(input), 201);
}

export async function update(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = updateVendorSchema.parse(req.body);
  sendOk(res, await vendorsService.updateVendor(req.params.id, input));
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await vendorsService.deleteVendor(req.params.id));
}
