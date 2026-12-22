import 'dotenv/config';
import { Role } from '@prisma/client';
import { hashPassword } from '../src/lib/password';
import { prisma } from '../src/lib/prisma';

async function main(): Promise<void> {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || 'Admin';

  if (!email || !password) {
    console.log('Skipping admin seed: set ADMIN_EMAIL and ADMIN_PASSWORD to provision an admin.');
    return;
  }

  const passwordHash = await hashPassword(password);
  const admin = await prisma.user.upsert({
    where: { email },
    update: { role: Role.ADMIN },
    create: { email, name, passwordHash, role: Role.ADMIN },
  });
  console.log(`Admin ready: ${admin.email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
