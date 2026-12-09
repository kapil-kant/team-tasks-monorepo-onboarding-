import { Request, Response } from 'express';
import { sendOk } from '../../common/http/response';
import { createTaskSchema, updateTaskStatusSchema } from './tasks.schema';
import * as tasksService from './tasks.service';

export async function list(req: Request, res: Response): Promise<void> {
  sendOk(res, await tasksService.listTasks(req.params.projectId));
}

export async function create(req: Request, res: Response): Promise<void> {
  const input = createTaskSchema.parse(req.body);
  sendOk(res, await tasksService.createTask(req.params.projectId, input), 201);
}

export async function updateStatus(req: Request, res: Response): Promise<void> {
  const input = updateTaskStatusSchema.parse(req.body);
  sendOk(res, await tasksService.updateTaskStatus(req.params.taskId, input));
}
