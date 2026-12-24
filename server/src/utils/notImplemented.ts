import type { RequestHandler } from 'express';
import { AppError } from './AppError';
import { ERROR_CODES } from './constants';

/**
 * 501 for a contract route that exists but is not built yet (API_CONTRACT §1.1: 501 INTEGRATION_ERROR).
 * `prototype` routes are filled in by later steps; `deferred` routes stay 501 in the prototype.
 */
export function notImplemented(feature: string, tag: 'prototype' | 'deferred' = 'prototype'): RequestHandler {
  const message =
    tag === 'deferred'
      ? `${feature} is deferred and not available in the prototype.`
      : `${feature} is not implemented yet.`;
  return (_req, _res, next) => {
    next(new AppError(501, ERROR_CODES.INTEGRATION_ERROR, message));
  };
}
