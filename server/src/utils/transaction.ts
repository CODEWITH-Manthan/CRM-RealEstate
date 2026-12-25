import mongoose, { type ClientSession } from 'mongoose';

/**
 * Run `fn` in a MongoDB transaction: everything it writes with `session` commits together or not
 * at all (AGENTS.md §5). The driver may retry `fn` on transient errors, so `fn` must be safe to rerun.
 */
export async function withTransaction<T>(fn: (session: ClientSession) => Promise<T>): Promise<T> {
  const session = await mongoose.startSession();
  try {
    let result: T | undefined;
    await session.withTransaction(async () => {
      result = await fn(session);
    });
    return result as T;
  } finally {
    await session.endSession();
  }
}

export function isDuplicateKeyError(err: unknown, field?: string): boolean {
  if (typeof err !== 'object' || err === null || (err as { code?: number }).code !== 11000) return false;
  if (!field) return true;
  const keyPattern = (err as { keyPattern?: Record<string, unknown> }).keyPattern;
  return Boolean(keyPattern && field in keyPattern);
}
