import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';
import {
  ERROR_CODES,
  ROLE_TIERS,
  type DataScope,
  type ModuleCode,
  type PermissionAction,
  type RoleTier,
} from '../utils/constants';

export interface RolePermissionEntry {
  module: ModuleCode;
  actions: PermissionAction[];
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  roleId: string;
  roleCode: string;
  roleTier: RoleTier;
  departmentId?: string;
  assignedProjectIds: string[];
  dataScope: DataScope;
  permissions: RolePermissionEntry[];
  sessionVersion: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export interface AccessTokenPayload {
  sub: string;
  email: string;
  name: string;
  roleId: string;
  roleCode: string;
  roleTier: RoleTier;
  departmentId?: string;
  assignedProjectIds: string[];
  dataScope: DataScope;
  permissions: RolePermissionEntry[];
  sessionVersion: number;
  type: 'access';
}

export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const header = req.header('authorization');
  if (!header || !header.startsWith('Bearer ')) {
    next(new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Authentication required.'));
    return;
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    next(new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Access token is missing.'));
    return;
  }

  try {
    const decoded = jwt.verify(token, env.ACCESS_TOKEN_SECRET) as AccessTokenPayload;
    if (decoded.type !== 'access' || !decoded.sub) {
      next(new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Invalid access token.'));
      return;
    }

    req.user = {
      id: decoded.sub,
      email: decoded.email,
      name: decoded.name,
      roleId: decoded.roleId,
      roleCode: decoded.roleCode,
      roleTier: decoded.roleTier,
      departmentId: decoded.departmentId,
      assignedProjectIds: decoded.assignedProjectIds ?? [],
      dataScope: decoded.dataScope,
      permissions: decoded.permissions ?? [],
      sessionVersion: decoded.sessionVersion,
    };
    next();
  } catch {
    next(new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Access token is invalid or expired.'));
  }
}

export function hasModulePermission(
  user: AuthenticatedUser,
  module: ModuleCode,
  action: PermissionAction,
): boolean {
  if (user.roleTier === ROLE_TIERS.SUPER_ADMIN) {
    return true;
  }
  const entry = user.permissions.find((p) => p.module === module);
  return Boolean(entry && entry.actions.includes(action));
}

export function requirePermission(module: ModuleCode, action: PermissionAction) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Authentication required.'));
      return;
    }
    if (!hasModulePermission(req.user, module, action)) {
      next(
        new AppError(
          403,
          ERROR_CODES.FORBIDDEN,
          `Missing permission "${action}" on module "${module}".`,
        ),
      );
      return;
    }
    next();
  };
}

/** Passes when the user holds at least one of the listed permissions (contract "A or B" routes). */
export function requireAnyPermission(options: Array<[ModuleCode, PermissionAction]>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Authentication required.'));
      return;
    }
    const user = req.user;
    if (!options.some(([module, action]) => hasModulePermission(user, module, action))) {
      const wanted = options.map(([module, action]) => `${module}.${action}`).join(' or ');
      next(new AppError(403, ERROR_CODES.FORBIDDEN, `Missing permission: requires ${wanted}.`));
      return;
    }
    next();
  };
}

export function requireRoleTier(allowedTiers: RoleTier[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Authentication required.'));
      return;
    }
    if (!allowedTiers.includes(req.user.roleTier)) {
      next(new AppError(403, ERROR_CODES.FORBIDDEN, 'Insufficient role tier for this action.'));
      return;
    }
    next();
  };
}

/**
 * Maker-checker invariant: the user who created a financial or payroll record cannot approve it.
 */
export function assertDifferentApprover(createdById: string, approverId: string): void {
  if (createdById === approverId) {
    throw new AppError(
      403,
      ERROR_CODES.MAKER_CHECKER_VIOLATION,
      'Maker-checker violation: the creator of this record cannot approve it.',
    );
  }
}

/**
 * Returns a MongoDB scope filter aligned with the authenticated user's dataScope.
 */
export function buildScopeFilter(
  user: AuthenticatedUser,
  options: { ownerField?: string; departmentField?: string; projectField?: string } = {},
): Record<string, unknown> {
  if (user.roleTier === ROLE_TIERS.SUPER_ADMIN || user.dataScope === 'ALL') {
    return {};
  }
  if (user.dataScope === 'DEPARTMENT' && options.departmentField && user.departmentId) {
    return { [options.departmentField]: user.departmentId };
  }
  if (user.dataScope === 'PROJECT' && options.projectField) {
    return { [options.projectField]: { $in: user.assignedProjectIds } };
  }
  if (options.ownerField) {
    return { [options.ownerField]: user.id };
  }
  // Deny by default when no safe scope field matches
  return { _id: null };
}
