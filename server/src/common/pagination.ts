import { z } from 'zod';

export const MAX_PAGE_SIZE = 100;

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(20),
});

export interface PaginatedResult<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
}

// Every list endpoint uses this helper: page/pageSize in, { data, page, pageSize, total } out.
export async function paginate<T>(
  model: { findMany: Function; count: Function },
  args: { where?: object; orderBy?: object; include?: object; select?: object },
  page: number,
  pageSize: number,
): Promise<PaginatedResult<T>> {
  const [data, total] = await Promise.all([
    model.findMany({ ...args, skip: (page - 1) * pageSize, take: pageSize }) as Promise<T[]>,
    model.count({ where: args.where }) as Promise<number>,
  ]);
  return { data, page, pageSize, total };
}
