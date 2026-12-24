import type { Model } from 'mongoose';
import { describe, expect, it } from 'vitest';
import { listQuerySchema, paginate, type ListQuery } from '../src/utils/listQuery';

const schema = listQuerySchema(['createdAt', 'name'] as const);

describe('listQuerySchema', () => {
  it('applies the contract defaults', () => {
    expect(schema.parse({})).toEqual({ page: 1, limit: 20, sortBy: 'createdAt', sortOrder: 'desc' });
  });

  it('coerces strings from the query string', () => {
    const q = schema.parse({ page: '3', limit: '50', from: '2026-04-01', sortBy: 'name', sortOrder: 'asc' });
    expect(q).toMatchObject({ page: 3, limit: 50, sortBy: 'name', sortOrder: 'asc' });
    expect(q.from).toBeInstanceOf(Date);
  });

  it('rejects out-of-range and non-allow-listed values', () => {
    expect(schema.safeParse({ limit: '101' }).success).toBe(false);
    expect(schema.safeParse({ page: '0' }).success).toBe(false);
    expect(schema.safeParse({ sortBy: 'internalCostPaise' }).success).toBe(false);
    expect(schema.safeParse({ from: '2026-02-01', to: '2026-01-01' }).success).toBe(false);
  });
});

/** Minimal model double that records the filter/sort/skip/limit it receives. */
function fakeModel() {
  const calls: { filter?: unknown; sort?: unknown; skip?: number; limit?: number; countFilter?: unknown } = {};
  const model = {
    find(filter: unknown) {
      calls.filter = filter;
      const chain = {
        sort(s: unknown) {
          calls.sort = s;
          return chain;
        },
        skip(n: number) {
          calls.skip = n;
          return chain;
        },
        limit(n: number) {
          calls.limit = n;
          return chain;
        },
        lean: async () => [],
      };
      return chain;
    },
    countDocuments: async (filter: unknown) => {
      calls.countFilter = filter;
      return 45;
    },
  };
  return { model: model as unknown as Model<unknown>, calls };
}

const baseQuery: ListQuery = { page: 2, limit: 20, sortBy: 'createdAt', sortOrder: 'desc' };

describe('paginate', () => {
  it('pages and reports meta', async () => {
    const { model, calls } = fakeModel();
    const { meta } = await paginate(model, { ownerId: 'u1' }, baseQuery);
    expect(calls.skip).toBe(20);
    expect(calls.limit).toBe(20);
    expect(calls.sort).toEqual({ createdAt: -1, _id: -1 });
    expect(meta).toEqual({ page: 2, limit: 20, total: 45, totalPages: 3 });
  });

  it('ANDs search and date filters with the scope so they can never widen it', async () => {
    const { model, calls } = fakeModel();
    const from = new Date('2026-04-01');
    await paginate(model, { ownerId: 'u1' }, { ...baseQuery, search: 'a.b', from }, {
      searchFields: ['name', 'phone'],
      dateField: 'issueDate',
    });
    expect(calls.filter).toEqual({
      $and: [
        { ownerId: 'u1' },
        { $or: [{ name: /a\.b/i }, { phone: /a\.b/i }] },
        { issueDate: { $gte: from } },
      ],
    });
    expect(calls.countFilter).toEqual(calls.filter);
  });

  it('ignores search when the endpoint has no search fields', async () => {
    const { model, calls } = fakeModel();
    await paginate(model, { _id: null }, { ...baseQuery, search: 'x' });
    expect(calls.filter).toEqual({ _id: null });
  });
});
