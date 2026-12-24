import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';

/**
 * Throwaway single-node replica set (so multi-document transactions work), one per test file.
 * The first run downloads a MongoDB binary (~100 MB); later runs reuse the cache.
 */
let replSet: MongoMemoryReplSet | undefined;

export const DB_HOOK_TIMEOUT_MS = 300_000;

export async function startMemoryDb(): Promise<void> {
  replSet = await MongoMemoryReplSet.create({ replSet: { count: 1, storageEngine: 'wiredTiger' } });
  await mongoose.connect(replSet.getUri(), { dbName: 'buildcore_test' });
  // Build unique indexes now, so duplicate-key behaviour is real in tests.
  await Promise.all(Object.values(mongoose.models).map((model) => model.syncIndexes()));
}

export async function stopMemoryDb(): Promise<void> {
  await mongoose.disconnect();
  await replSet?.stop();
  replSet = undefined;
}
