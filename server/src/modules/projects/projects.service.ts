import { Project } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { prisma } from '../../lib/prisma';
import { CreateProjectInput } from './projects.schema';

export async function listProjects(): Promise<Project[]> {
  return prisma.project.findMany({ orderBy: { createdAt: 'desc' } });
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
