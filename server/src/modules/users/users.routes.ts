import { Router } from 'express';
import { authenticate, requirePermission, requireRoleTier } from '../../middleware/auth';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { AppError } from '../../utils/AppError';
import { ERROR_CODES, MAX_ADMINS, MAX_SUPER_ADMINS, ROLE_TIERS } from '../../utils/constants';
import { Role, User } from '../../models';
import { buildRoleMatrix } from './access';
import { loadCurrentUser } from './currentUser';

export const usersRouter = Router();
export const rolesRouter = Router();

usersRouter.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    sendSuccess(res, await loadCurrentUser(req.user!.id), 'Current user profile');
  }),
);

usersRouter.get(
  '/',
  authenticate,
  requirePermission('roles', 'view'),
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page ?? 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 20)));
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find()
        .select('-passwordHash -twoFactorSecretEncrypted')
        .populate('roleId', 'name code tier dataScope')
        .populate('departmentId', 'name code')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(),
    ]);

    sendSuccess(res, users, 'Users fetched', 200, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  }),
);

export function assertAdminHierarchyLimits(params: {
  targetRoleTier: string;
  currentSuperAdminCount: number;
  currentAdminCount: number;
}): void {
  if (params.targetRoleTier === ROLE_TIERS.SUPER_ADMIN && params.currentSuperAdminCount >= MAX_SUPER_ADMINS) {
    throw new AppError(409, ERROR_CODES.CONFLICT, 'Only one Super Admin account is permitted.');
  }
  if (params.targetRoleTier === ROLE_TIERS.ADMIN && params.currentAdminCount >= MAX_ADMINS) {
    throw new AppError(
      409,
      ERROR_CODES.CONFLICT,
      `Maximum of ${MAX_ADMINS} Admin accounts permitted (subject to business confirmation).`,
    );
  }
}

rolesRouter.get(
  '/',
  authenticate,
  requirePermission('roles', 'view'),
  asyncHandler(async (_req, res) => {
    const roles = await Role.find().sort({ tier: 1, name: 1 }).lean();
    sendSuccess(res, roles, 'Roles fetched');
  }),
);

const TIER_ORDER = { SUPER_ADMIN: 0, ADMIN: 1, MANAGER: 2, STAFF: 3 } as const;

rolesRouter.get(
  '/matrix',
  authenticate,
  requirePermission('roles', 'view'),
  asyncHandler(async (_req, res) => {
    const roles = await Role.find({ isActive: true }).select('code name tier dataScope permissions').lean();
    roles.sort((a, b) => TIER_ORDER[a.tier] - TIER_ORDER[b.tier] || a.name.localeCompare(b.name));
    sendSuccess(res, buildRoleMatrix(roles), 'Role permission matrix');
  }),
);

rolesRouter.patch(
  '/:id',
  authenticate,
  requireRoleTier([ROLE_TIERS.SUPER_ADMIN]),
  asyncHandler(async (_req, _res) => {
    throw new AppError(
      501,
      ERROR_CODES.INTEGRATION_ERROR,
      'Role permission matrix updates require approved validation and audit hooks before enabling.',
    );
  }),
);
