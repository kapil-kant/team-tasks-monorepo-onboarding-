import { Prisma, Role, Sprint, SprintStatus, Task, TaskStatus } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { AuthUser } from '../../common/types';
import { prisma } from '../../lib/prisma';
import { getProject } from '../projects/projects.service';
import { SPRINT_ENTITY } from './sprints.constants';
import {
  CompleteSprintInput,
  CreateSprintInput,
  ListSprintsQuery,
  ListSprintTasksQuery,
  UpdateSprintInput,
} from './sprints.schema';

export async function listSprints(projectId: string, query: ListSprintsQuery): Promise<PaginatedResult<Sprint>> {
  await getProject(projectId);
  const where: Prisma.SprintWhereInput = {
    projectId,
    ...(query.search ? { name: { contains: query.search, mode: 'insensitive' as const } } : {}),
    ...(query.status ? { status: query.status } : {}),
  };
  return paginate<Sprint>(prisma.sprint, { where, orderBy: { createdAt: 'desc' } }, query.page, query.pageSize);
}

export async function getSprint(id: string): Promise<Sprint> {
  const item = await prisma.sprint.findUnique({ where: { id } });
  if (!item) {
    throw AppError.notFound(SPRINT_ENTITY);
  }
  return item;
}

// Only the person who created an entry, or an admin, may change or remove it.
function assertCanModify(item: Sprint, actor: AuthUser): void {
  if (actor.role !== Role.ADMIN && item.createdById !== actor.userId) {
    throw AppError.forbidden('Only the creator or an admin can change this');
  }
}

// Only one sprint per project may be active; the DB partial unique index backs this up.
async function assertNoActiveSprint(projectId: string, exceptId?: string): Promise<void> {
  const active = await prisma.sprint.findFirst({ where: { projectId, status: SprintStatus.ACTIVE } });
  if (active && active.id !== exceptId) {
    throw AppError.conflict('This project already has an active sprint');
  }
}

function asActiveSprintConflict(error: unknown): unknown {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    return AppError.conflict('This project already has an active sprint');
  }
  return error;
}

export async function createSprint(projectId: string, actor: AuthUser, input: CreateSprintInput): Promise<Sprint> {
  await getProject(projectId);
  if (input.status === SprintStatus.ACTIVE) {
    await assertNoActiveSprint(projectId);
  }
  try {
    return await prisma.sprint.create({ data: { ...input, projectId, createdById: actor.userId } });
  } catch (error) {
    throw asActiveSprintConflict(error);
  }
}

export async function updateSprint(id: string, actor: AuthUser, input: UpdateSprintInput): Promise<Sprint> {
  const existing = await getSprint(id);
  assertCanModify(existing, actor);
  if (input.status === SprintStatus.ACTIVE) {
    await assertNoActiveSprint(existing.projectId, id);
  }
  try {
    return await prisma.sprint.update({ where: { id }, data: input });
  } catch (error) {
    throw asActiveSprintConflict(error);
  }
}

export async function deleteSprint(id: string, actor: AuthUser): Promise<void> {
  assertCanModify(await getSprint(id), actor);
  // Deleting a sprint never deletes its tasks: they go back to the backlog.
  await prisma.$transaction([
    prisma.task.updateMany({ where: { sprintId: id }, data: { sprintId: null } }),
    prisma.sprint.delete({ where: { id } }),
  ]);
}

export async function startSprint(id: string, actor: AuthUser): Promise<Sprint> {
  const sprint = await getSprint(id);
  assertCanModify(sprint, actor);
  if (sprint.status !== SprintStatus.PLANNED) {
    throw AppError.conflict('Only a planned sprint can be started');
  }
  if (!sprint.startsOn || !sprint.endsOn) {
    throw AppError.badRequest('A sprint needs a start date and an end date');
  }
  if (sprint.endsOn <= sprint.startsOn) {
    throw AppError.badRequest('The sprint end date must be after its start date');
  }
  await assertNoActiveSprint(sprint.projectId, id);
  try {
    return await prisma.sprint.update({ where: { id }, data: { status: SprintStatus.ACTIVE } });
  } catch (error) {
    throw asActiveSprintConflict(error);
  }
}

export async function completeSprint(id: string, actor: AuthUser, input: CompleteSprintInput): Promise<Sprint> {
  const sprint = await getSprint(id);
  assertCanModify(sprint, actor);
  if (sprint.status !== SprintStatus.ACTIVE) {
    throw AppError.conflict('Only an active sprint can be completed');
  }
  const targetId = input.moveToSprintId ?? null;
  if (targetId) {
    if (targetId === id) {
      throw AppError.badRequest('Unfinished tasks cannot move to the sprint being completed');
    }
    const target = await getSprint(targetId);
    if (target.projectId !== sprint.projectId) {
      throw AppError.badRequest('Unfinished tasks can only move to a sprint of the same project');
    }
    if (target.status === SprintStatus.CLOSED) {
      throw AppError.conflict('Unfinished tasks cannot move to a completed sprint');
    }
  }
  // Done tasks stay in the sprint; the rest move in the same transaction that closes it.
  const [, closed] = await prisma.$transaction([
    prisma.task.updateMany({
      where: { sprintId: id, status: { not: TaskStatus.DONE } },
      data: { sprintId: targetId },
    }),
    prisma.sprint.update({ where: { id }, data: { status: SprintStatus.CLOSED } }),
  ]);
  return closed;
}

export async function listSprintTasks(id: string, query: ListSprintTasksQuery): Promise<PaginatedResult<Task>> {
  await getSprint(id);
  const where: Prisma.TaskWhereInput = {
    sprintId: id,
    ...(query.status && { status: query.status }),
  };
  return paginate<Task>(prisma.task, { where, orderBy: { createdAt: 'asc' } }, query.page, query.pageSize);
}

export async function getSprintProgress(id: string): Promise<{ done: number; total: number }> {
  await getSprint(id);
  const [total, done] = await Promise.all([
    prisma.task.count({ where: { sprintId: id } }),
    prisma.task.count({ where: { sprintId: id, status: TaskStatus.DONE } }),
  ]);
  return { done, total };
}
