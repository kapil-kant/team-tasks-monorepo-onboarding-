import { ProjectDocument, Prisma, Role } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { AuthUser } from '../../common/types';
import { prisma } from '../../lib/prisma';
import { getProject } from '../projects/projects.service';
import { PROJECTDOCUMENT_ENTITY } from './documents.constants';
import { CreateProjectDocumentInput, ListProjectDocumentsQuery, UpdateProjectDocumentInput } from './documents.schema';

export async function listProjectDocuments(projectId: string, query: ListProjectDocumentsQuery): Promise<PaginatedResult<ProjectDocument>> {
  await getProject(projectId);
  const where: Prisma.ProjectDocumentWhereInput = {
    projectId,
    ...(query.search ? { title: { contains: query.search, mode: 'insensitive' as const } } : {}),
  };
  return paginate<ProjectDocument>(prisma.projectDocument, { where, orderBy: { createdAt: 'desc' } }, query.page, query.pageSize);
}

export async function getProjectDocument(id: string): Promise<ProjectDocument> {
  const item = await prisma.projectDocument.findUnique({ where: { id } });
  if (!item) {
    throw AppError.notFound(PROJECTDOCUMENT_ENTITY);
  }
  return item;
}

// Only the person who created an entry, or an admin, may change or remove it.
function assertCanModify(item: ProjectDocument, actor: AuthUser): void {
  if (actor.role !== Role.ADMIN && item.createdById !== actor.userId) {
    throw AppError.forbidden('Only the creator or an admin can change this');
  }
}

export async function createProjectDocument(projectId: string, actor: AuthUser, input: CreateProjectDocumentInput): Promise<ProjectDocument> {
  await getProject(projectId);
  return prisma.projectDocument.create({ data: { ...input, projectId, createdById: actor.userId } });
}

export async function updateProjectDocument(id: string, actor: AuthUser, input: UpdateProjectDocumentInput): Promise<ProjectDocument> {
  assertCanModify(await getProjectDocument(id), actor);
  return prisma.projectDocument.update({ where: { id }, data: input });
}

export async function deleteProjectDocument(id: string, actor: AuthUser): Promise<void> {
  assertCanModify(await getProjectDocument(id), actor);
  await prisma.projectDocument.delete({ where: { id } });
}
