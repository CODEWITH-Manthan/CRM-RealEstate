import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/db';
import { logger } from '../config/logger';
import '../models';

/**
 * `npm run db:indexes` (dry run) / `npm run db:indexes -- --apply`
 *
 * Brings each collection's indexes in line with the Mongoose schemas: shows what would be dropped
 * and created, and only changes anything with --apply. Needed when an index changes shape (for
 * example `leads.phoneNormalized` becoming unique), because autoIndex will not replace an existing
 * index with different options. If unique data is violated, that model fails and the others go on.
 */
async function main(): Promise<void> {
  const apply = process.argv.includes('--apply');
  await connectDatabase();
  let failures = 0;
  try {
    for (const model of Object.values(mongoose.models)) {
      const diff = await model.diffIndexes();
      if (diff.toDrop.length === 0 && diff.toCreate.length === 0) continue;
      logger.info(
        { collection: model.collection.collectionName, toDrop: diff.toDrop, toCreate: diff.toCreate },
        apply ? 'Syncing indexes' : 'Index changes needed (dry run)',
      );
      if (!apply) continue;
      try {
        await model.syncIndexes();
      } catch (err) {
        failures += 1;
        logger.error(
          { collection: model.collection.collectionName, err: err instanceof Error ? err.message : String(err) },
          'Index sync failed (check for duplicate values)',
        );
      }
    }
    logger.info(apply ? 'Index sync finished' : 'Dry run finished; re-run with --apply to change indexes');
  } finally {
    await disconnectDatabase();
  }
  if (failures > 0) process.exitCode = 1;
}

main().catch((err: unknown) => {
  logger.error({ err: err instanceof Error ? err.message : String(err) }, 'Index sync failed');
  process.exitCode = 1;
});
