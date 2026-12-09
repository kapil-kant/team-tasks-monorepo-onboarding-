import { Prisma } from '@prisma/client';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { PublicUser } from '../auth/auth.service';
import { ListUsersQuery } from './users.schema';

// Never return passwordHash: list queries always go through this select.
const PUBLIC_USER_SELECT = { id: true, email: true, name: true, role: true } satisfies Prisma.UserSelect;

export async function listUsers(query: ListUsersQuery): Promise<PaginatedResult<PublicUser>> {
  const where: Prisma.UserWhereInput = query.search
    ? { OR: [{ name: { contains: query.search, mode: 'insensitive' } }, { email: { contains: query.search, mode: 'insensitive' } }] }
    : {};
  return paginate<PublicUser>(prisma.user, { where, orderBy: { name: 'asc' }, select: PUBLIC_USER_SELECT }, query.page, query.pageSize);
}
