import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import {
  assignTaskSchema,
  createTaskSchema,
  listTasksQuerySchema,
  moveTaskToSprintSchema,
  updateTaskStatusSchema,
} from './tasks.schema';
import * as tasksService from './tasks.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listTasksQuerySchema.parse(req.query);
  sendPage(res, await tasksService.listTasks(req.params.projectId, query));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createTaskSchema.parse(req.body);
  sendOk(res, await tasksService.createTask(req.params.projectId, input), 201);
}

export async function updateStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = updateTaskStatusSchema.parse(req.body);
  sendOk(res, await tasksService.updateTaskStatus(req.params.taskId, input));
}

export async function assign(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = assignTaskSchema.parse(req.body);
  sendOk(res, await tasksService.assignTask(req.params.taskId, input));
}

export async function moveToSprint(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = moveTaskToSprintSchema.parse(req.body);
  sendOk(res, await tasksService.moveTaskToSprint(req.params.taskId, input));
}
