import { connectDatabase, disconnectDatabase } from '../config/db';
import { env } from '../config/env';
import { logger } from '../config/logger';
import { seedDemoCrm } from './seedDemoCrm';

/** `npm run seed:demo`: add demo leads, follow-ups and customers (run `seed:access` first). */
async function main(): Promise<void> {
  await connectDatabase();
  try {
    logger.info(await seedDemoCrm({ nodeEnv: env.NODE_ENV }), 'Demo CRM data seeded');
  } finally {
    await disconnectDatabase();
  }
}

main().catch((err: unknown) => {
  logger.error({ err: err instanceof Error ? err.message : String(err) }, 'Demo CRM seeding failed');
  process.exitCode = 1;
});
