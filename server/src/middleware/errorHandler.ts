import type { Request, Response, NextFunction } from 'express';
import { logger } from '../config/logger';
import { AppError } from '../utils/AppError';
import { ERROR_CODES } from '../utils/constants';
import { sendError } from '../utils/apiResponse';

export function notFoundHandler(req: Request, res: Response): void {
  sendError(res, `Route not found: ${req.method} ${req.originalUrl}`, 404, ERROR_CODES.NOT_FOUND);
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    logger.warn(
      { requestId: req.requestId, code: err.code, statusCode: err.statusCode, path: req.originalUrl },
      err.message,
    );
    sendError(res, err.message, err.statusCode, err.code, err.errors ?? []);
    return;
  }

  // Mongoose duplicate key error
  if (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code?: number }).code === 11000
  ) {
    logger.warn({ requestId: req.requestId, path: req.originalUrl }, 'Duplicate key conflict');
    sendError(res, 'A record with this unique identifier already exists.', 409, ERROR_CODES.CONFLICT);
    return;
  }

  logger.error(
    { requestId: req.requestId, path: req.originalUrl, err: err instanceof Error ? err.message : 'Unknown error' },
    'Unhandled server error',
  );
  sendError(res, 'Internal server error', 500, ERROR_CODES.INTERNAL_ERROR);
}
