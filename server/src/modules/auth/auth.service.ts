import { Role, User } from '@prisma/client';
import { AppError } from '../../common/errors/AppError';
import { signToken } from '../../lib/jwt';
import { checkPassword, DUMMY_PASSWORD_HASH, hashPassword } from '../../lib/password';
import { prisma } from '../../lib/prisma';
import { LoginInput, RegisterInput } from './auth.schema';

export type PublicUser = Pick<User, 'id' | 'email' | 'name' | 'role' | 'departmentId' | 'designationId'>;

export interface AuthResult {
  token: string;
  user: PublicUser;
}

function toPublicUser(user: User): PublicUser {
  return { id: user.id, email: user.email, name: user.name, role: user.role, departmentId: user.departmentId, designationId: user.designationId };
}

function toAuthResult(user: User): AuthResult {
  return { token: signToken({ userId: user.id, email: user.email, role: user.role }), user: toPublicUser(user) };
}

export async function register(input: RegisterInput): Promise<AuthResult> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw AppError.conflict('An account with this email already exists');
  }
  // The very first account becomes the admin; everyone after is a member.
  const isFirstUser = (await prisma.user.count()) === 0;
  const user = await prisma.user.create({
    data: {
      email: input.email,
      name: input.name,
      passwordHash: await hashPassword(input.password),
      role: isFirstUser ? Role.ADMIN : Role.MEMBER,
    },
  });
  return toAuthResult(user);
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  // Always run one comparison so unknown emails cost the same as a wrong password.
  const passwordMatches = await checkPassword(input.password, user ? user.passwordHash : DUMMY_PASSWORD_HASH);
  if (!user || !passwordMatches) {
    throw AppError.unauthorized('Wrong email or password');
  }
  return toAuthResult(user);
}

export async function getCurrentUser(userId: string): Promise<PublicUser> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw AppError.unauthorized();
  }
  return toPublicUser(user);
}
