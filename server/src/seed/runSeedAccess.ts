import { connectDatabase, disconnectDatabase } from '../config/db';
import { env } from '../config/env';
import { logger } from '../config/logger';
import { ROLES, demoEmail } from './accessData';
import { seedAccess } from './seedAccess';

/** `npm run seed:access`: create or refresh roles and one demo login per role (development only). */
async function main(): Promise<void> {
  if (!env.DEMO_PASSWORD) {
    throw new Error('Set DEMO_PASSWORD (8+ characters) in server/.env before seeding demo users.');
  }
  await connectDatabase();
  try {
    const result = await seedAccess({ password: env.DEMO_PASSWORD, nodeEnv: env.NODE_ENV });
    logger.info(result, 'Demo access seeded');
    // Emails only; the password is never printed.
    logger.info({ logins: ROLES.map((r) => demoEmail(r.code)) }, 'Demo logins (password = DEMO_PASSWORD)');
  } finally {
    await disconnectDatabase();
  }
}

main().catch((err: unknown) => {
  logger.error({ err: err instanceof Error ? err.message : String(err) }, 'Seeding failed');
  process.exitCode = 1;
});
