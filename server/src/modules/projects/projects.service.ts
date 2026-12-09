import { Prisma, Project } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { CreateProjectInput, ListProjectsQuery } from './projects.schema';

export async function listProjects(query: ListProjectsQuery): Promise<PaginatedResult<Project>> {
  const where: Prisma.ProjectWhereInput = query.search ? { name: { contains: query.search, mode: 'insensitive' } } : {};
  return paginate<Project>(prisma.project, { where, orderBy: { createdAt: 'desc' } }, query.page, query.pageSize);
}

export async function getProject(id: string): Promise<Project> {
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) {
    throw AppError.notFound('Project');
  }
  return project;
}

export async function createProject(input: CreateProjectInput): Promise<Project> {
  const existing = await prisma.project.findUnique({ where: { name: input.name } });
  if (existing) {
    throw AppError.conflict('A project with this name already exists');
  }
  return prisma.project.create({ data: { name: input.name } });
}
