import { Router } from 'express';
import { authenticate, requirePermission, requireRoleTier } from '../../middleware/auth';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { AppError } from '../../utils/AppError';
import { ERROR_CODES, MAX_ADMINS, MAX_SUPER_ADMINS, ROLE_TIERS } from '../../utils/constants';
import { Role, User } from '../../models';

export const usersRouter = Router();
export const rolesRouter = Router();

usersRouter.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    sendSuccess(res, req.user, 'Current user profile');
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
