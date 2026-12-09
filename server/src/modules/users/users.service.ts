import { Prisma } from '@prisma/client';
import { paginate, PaginatedResult } from '../../common/pagination';
import { prisma } from '../../lib/prisma';
import { AppError } from '../../common/errors/AppError';
import { PublicUser } from '../auth/auth.service';
import { ListUsersQuery, DirectoryQuery, UpdateUserOrganizationInput } from './users.schema';

// Never return passwordHash: list queries always go through this select.
const PUBLIC_USER_SELECT = { id: true, email: true, name: true, role: true, departmentId: true, designationId: true } satisfies Prisma.UserSelect;

export async function listUsers(query: ListUsersQuery): Promise<PaginatedResult<PublicUser>> {
  const where: Prisma.UserWhereInput = query.search
    ? { OR: [{ name: { contains: query.search, mode: 'insensitive' } }, { email: { contains: query.search, mode: 'insensitive' } }] }
    : {};
  return paginate<PublicUser>(prisma.user, { where, orderBy: { name: 'asc' }, select: PUBLIC_USER_SELECT }, query.page, query.pageSize);
}

export async function listUserDirectory(query: DirectoryQuery): Promise<PaginatedResult<PublicUser>> {
  const where: Prisma.UserWhereInput = query.search
    ? { OR: [{ name: { contains: query.search, mode: 'insensitive' } }, { email: { contains: query.search, mode: 'insensitive' } }] }
    : {};
  return paginate<PublicUser>(prisma.user, { where, orderBy: { name: 'asc' }, select: PUBLIC_USER_SELECT }, query.page, query.pageSize);
}

export async function updateUserOrganization(userId: string, input: UpdateUserOrganizationInput): Promise<PublicUser> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw AppError.notFound('User');
  }
  if (input.departmentId && !(await prisma.department.findUnique({ where: { id: input.departmentId } }))) {
    throw AppError.notFound('Department');
  }
  if (input.designationId && !(await prisma.designation.findUnique({ where: { id: input.designationId } }))) {
    throw AppError.notFound('Designation');
  }
  return prisma.user.update({
    where: { id: userId },
    data: { departmentId: input.departmentId, designationId: input.designationId },
    select: PUBLIC_USER_SELECT,
  });
}
