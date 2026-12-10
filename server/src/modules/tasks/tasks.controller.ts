import { Response } from 'express';
import { sendOk, sendPage } from '../../common/http/response';
import { AuthenticatedRequest } from '../../common/types';
import {
  assignTaskSchema,
  createTaskSchema,
  listFollowedTasksQuerySchema,
  listTasksQuerySchema,
  updateTaskStatusSchema,
} from './tasks.schema';
import * as tasksService from './tasks.service';

export async function list(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listTasksQuerySchema.parse(req.query);
  sendPage(res, await tasksService.listTasks(req.params.projectId, query, req.user!.userId));
}

export async function listFollowed(req: AuthenticatedRequest, res: Response): Promise<void> {
  const query = listFollowedTasksQuerySchema.parse(req.query);
  sendPage(res, await tasksService.listFollowedTasks(req.user!.userId, query));
}

export async function create(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = createTaskSchema.parse(req.body);
  sendOk(res, await tasksService.createTask(req.params.projectId, input), 201);
}

export async function updateStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = updateTaskStatusSchema.parse(req.body);
  sendOk(res, await tasksService.updateTaskStatus(req.params.taskId, input, req.user!.userId));
}

export async function follow(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await tasksService.followTask(req.params.taskId, req.user!.userId));
}

export async function unfollow(req: AuthenticatedRequest, res: Response): Promise<void> {
  sendOk(res, await tasksService.unfollowTask(req.params.taskId, req.user!.userId));
}

export async function assign(req: AuthenticatedRequest, res: Response): Promise<void> {
  const input = assignTaskSchema.parse(req.body);
  sendOk(res, await tasksService.assignTask(req.params.taskId, input));
}
