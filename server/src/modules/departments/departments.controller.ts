import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { departmentNameSchema, listDepartmentsQuerySchema } from './departments.schema';
import * as departmentsService from './departments.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listDepartmentsQuerySchema.parse(req.query);
  sendPage(res, await departmentsService.listDepartments(query));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = departmentNameSchema.parse(req.body);
  sendOk(res, await departmentsService.createDepartment(input), 201);
}

export async function rename(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = departmentNameSchema.parse(req.body);
  sendOk(res, await departmentsService.renameDepartment(req.params.departmentId, input));
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await departmentsService.deleteDepartment(req.params.departmentId));
}
