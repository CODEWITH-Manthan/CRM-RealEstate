import type { ClientSession } from 'mongoose';
import { NumberingSequence } from '../models';

/** Sequences that do not reset per financial year (lead and customer codes). */
export const NO_FINANCIAL_YEAR = 'ALL';

export interface NumberingSpec {
  documentType: string;
  prefix: string;
  padding?: number;
  financialYear?: string;
}

function isDuplicateKey(err: unknown): boolean {
  return typeof err === 'object' && err !== null && (err as { code?: number }).code === 11000;
}

/**
 * Allocate the next document number atomically (DATABASE.md §7.8). A number, once returned, is
 * never handed out again. Pass the caller's session so the allocation commits or rolls back with
 * the document that uses it.
 *
 * [PLACEHOLDER] Formats follow decision D3, e.g. `LD-0001`, `CUS-0001`.
 */
export async function allocateNumber(spec: NumberingSpec, session?: ClientSession): Promise<string> {
  const financialYear = spec.financialYear ?? NO_FINANCIAL_YEAR;
  const filter = { documentType: spec.documentType, financialYear };

  // 1. Make sure the counter exists. Two first-time callers can race on the unique index; the loser
  //    sees a duplicate-key error and simply uses the counter the winner created. This runs outside
  //    the caller's transaction on purpose: inside one, any duplicate-key error aborts the whole
  //    transaction. Creating an empty counter allocates nothing, so it need not roll back.
  try {
    await NumberingSequence.updateOne(
      filter,
      { $setOnInsert: { prefix: spec.prefix, padding: spec.padding ?? 4, nextNumber: 1, isActive: true } },
      { upsert: true },
    );
  } catch (err) {
    if (!isDuplicateKey(err)) throw err;
  }

  // 2. Take the current value and increment in one atomic operation.
  const before = await NumberingSequence.findOneAndUpdate(
    { ...filter, isActive: true },
    { $inc: { nextNumber: 1 } },
    { returnDocument: 'before', session },
  ).lean();
  if (!before) {
    throw new Error(`Numbering sequence ${spec.documentType}/${financialYear} is inactive.`);
  }
  return `${before.prefix}${String(before.nextNumber).padStart(before.padding, '0')}`;
}

export const LEAD_NUMBERING: NumberingSpec = { documentType: 'lead', prefix: 'LD-' };
export const CUSTOMER_NUMBERING: NumberingSpec = { documentType: 'customer', prefix: 'CUS-' };
