import { Tag, Prisma } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { TAG_ENTITY } from './tags.constants';
import { CreateTagInput, ListTagsQuery, UpdateTagInput } from './tags.schema';

export async function listTags(query: ListTagsQuery): Promise<PaginatedResult<Tag>> {
  const where: Prisma.TagWhereInput = {
    ...(query.search ? { name: { contains: query.search, mode: 'insensitive' as const } } : {}),
  };
  return paginate<Tag>(prisma.tag, { where, orderBy: { name: 'asc' } }, query.page, query.pageSize);
}

export async function getTag(id: string): Promise<Tag> {
  const item = await prisma.tag.findUnique({ where: { id } });
  if (!item) {
    throw AppError.notFound(TAG_ENTITY);
  }
  return item;
}

async function assertNameFree(value: string | undefined, exceptId?: string): Promise<void> {
  if (!value) {
    return;
  }
  const existing = await prisma.tag.findUnique({ where: { name: value } });
  if (existing && existing.id !== exceptId) {
    throw AppError.conflict('A tag with this name already exists');
  }
}

export async function createTag(input: CreateTagInput): Promise<Tag> {
  await assertNameFree(input.name);
  return prisma.tag.create({ data: input });
}

export async function updateTag(id: string, input: UpdateTagInput): Promise<Tag> {
  await getTag(id);
  await assertNameFree(input.name, id);
  return prisma.tag.update({ where: { id }, data: input });
}

export async function deleteTag(id: string): Promise<void> {
  await getTag(id);
  await prisma.tag.delete({ where: { id } });
}
