import { Faq, Prisma } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { FAQ_ENTITY } from './faqs.constants';
import { CreateFaqInput, ListFaqsQuery, UpdateFaqInput } from './faqs.schema';

export async function listFaqs(query: ListFaqsQuery): Promise<PaginatedResult<Faq>> {
  const where: Prisma.FaqWhereInput = {
    ...(query.search ? { question: { contains: query.search, mode: 'insensitive' as const } } : {}),
  };
  return paginate<Faq>(prisma.faq, { where, orderBy: { question: 'asc' } }, query.page, query.pageSize);
}

export async function getFaq(id: string): Promise<Faq> {
  const item = await prisma.faq.findUnique({ where: { id } });
  if (!item) {
    throw AppError.notFound(FAQ_ENTITY);
  }
  return item;
}

export async function createFaq(input: CreateFaqInput): Promise<Faq> {
  return prisma.faq.create({ data: input });
}

export async function updateFaq(id: string, input: UpdateFaqInput): Promise<Faq> {
  await getFaq(id);
  return prisma.faq.update({ where: { id }, data: input });
}

export async function deleteFaq(id: string): Promise<void> {
  await getFaq(id);
  await prisma.faq.delete({ where: { id } });
}
