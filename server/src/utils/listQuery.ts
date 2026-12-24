import type { Request } from 'express';
import type { QueryFilter, Model } from 'mongoose';
import { z, type ZodRawShape } from 'zod';
import type { PaginationMeta } from './apiResponse';

/** A MongoDB ObjectId as a 24-character hex string. Invalid ids are a 400, never a CastError 500. */
export const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'must be a valid id');

/** `{ id }` route params. */
export const idParams = z.object({ id: objectId });

/**
 * Common list query (API_CONTRACT §1.3): page, limit, search, sortBy (allow-listed), sortOrder,
 * from/to. `extra` adds module-specific filters.
 */
export function listQuerySchema<S extends readonly [string, ...string[]], E extends ZodRawShape = {}>(
  sortFields: S,
  extra?: E,
) {
  return z
    .object({
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(100).default(20),
      search: z.string().trim().min(1).max(100).optional(),
      // The first allow-listed field is the default sort.
      sortBy: z.enum(sortFields).default(sortFields[0]),
      sortOrder: z.enum(['asc', 'desc']).default('desc'),
      from: z.coerce.date().optional(),
      to: z.coerce.date().optional(),
      ...(extra ?? ({} as E)),
    })
    .refine(
      (q) => {
        // zod 4 cannot infer base keys through the generic `extra` spread, so name them here.
        const { from, to } = q as Pick<ListQuery, 'from' | 'to'>;
        return !from || !to || from <= to;
      },
      { message: 'from must be on or before to', path: ['from'] },
    );
}

export interface ListQuery {
  page: number;
  limit: number;
  search?: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  from?: Date;
  to?: Date;
}

export interface ListOptions {
  /** Fields matched case-insensitively by `search`. */
  searchFields?: string[];
  /** Field the from/to range applies to. Defaults to createdAt. */
  dateField?: string;
}

/** Read a query that `validate({ query })` has already parsed. */
export function validatedQuery<T>(req: Request): T {
  return req.query as unknown as T;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Paged, scoped list. The scope filter is always ANDed with the user's search/date filters,
 * so query parameters can never widen the caller's data scope.
 */
export async function paginate<T>(
  model: Model<T>,
  scopeFilter: QueryFilter<T>,
  query: ListQuery,
  options: ListOptions = {},
): Promise<{ items: unknown[]; meta: PaginationMeta }> {
  const clauses: QueryFilter<T>[] = [scopeFilter];

  if (query.search && options.searchFields?.length) {
    const pattern = new RegExp(escapeRegex(query.search), 'i');
    clauses.push({ $or: options.searchFields.map((field) => ({ [field]: pattern })) } as QueryFilter<T>);
  }

  if (query.from || query.to) {
    const range: Record<string, Date> = {};
    if (query.from) range.$gte = query.from;
    if (query.to) range.$lte = query.to;
    clauses.push({ [options.dateField ?? 'createdAt']: range } as QueryFilter<T>);
  }

  const filter = (clauses.length === 1 ? scopeFilter : { $and: clauses }) as QueryFilter<T>;
  const skip = (query.page - 1) * query.limit;
  const sort: Record<string, 1 | -1> = { [query.sortBy]: query.sortOrder === 'asc' ? 1 : -1, _id: -1 };

  const [items, total] = await Promise.all([
    model.find(filter).sort(sort).skip(skip).limit(query.limit).lean(),
    model.countDocuments(filter),
  ]);

  return {
    items,
    meta: { page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit) },
  };
}
