import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import { createHolidaySchema, listHolidaysQuerySchema } from './holidays.schema';
import * as holidaysService from './holidays.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listHolidaysQuerySchema.parse(req.query);
  sendPage(res, await holidaysService.listHolidays(query));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createHolidaySchema.parse(req.body);
  sendOk(res, await holidaysService.createHoliday(input), 201);
}

export async function remove(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await holidaysService.deleteHoliday(req.params.holidayId));
}
