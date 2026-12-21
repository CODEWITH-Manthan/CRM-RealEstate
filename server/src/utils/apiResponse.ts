import type { Response } from 'express';
import type { FieldError } from './AppError';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  message = 'OK',
  statusCode = 200,
  meta: PaginationMeta | Record<string, unknown> | null = null,
): Response {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    meta,
  });
}

export function sendError(
  res: Response,
  message: string,
  statusCode = 500,
  code = 'INTERNAL_ERROR',
  errors: FieldError[] = [],
): Response {
  return res.status(statusCode).json({
    success: false,
    code,
    message,
    errors,
  });
}
