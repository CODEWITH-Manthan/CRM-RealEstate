import { Role, User } from '../../models';
import { AppError } from '../../utils/AppError';
import { ERROR_CODES, ROLE_TIERS, type DataScope, type RoleTier } from '../../utils/constants';
import { deriveModuleAccess, type PermissionEntry } from './access';

interface UserFields {
  _id: unknown;
  name: string;
  email: string;
  designation?: string;
  departmentId?: unknown;
  assignedProjectIds?: unknown[];
  isActive: boolean;
  twoFactorEnabled: boolean;
}

interface RoleFields {
  _id: unknown;
  code: string;
  name: string;
  tier: RoleTier;
  dataScope: DataScope;
  permissions: PermissionEntry[];
}

/**
 * `CurrentUser` DTO (API_CONTRACT §2). Built from explicit fields only: never the password hash,
 * 2FA secret or session version.
 */
export function toCurrentUser(user: UserFields, role: RoleFields) {
  const permissions = role.permissions.map((p) => ({ module: p.module, actions: [...p.actions] }));
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    designation: user.designation,
    departmentId: user.departmentId ? String(user.departmentId) : undefined,
    assignedProjectIds: (user.assignedProjectIds ?? []).map(String),
    isActive: user.isActive,
    twoFactorEnabled: user.twoFactorEnabled,
    role: {
      id: String(role._id),
      code: role.code,
      name: role.name,
      tier: role.tier,
      dataScope: role.dataScope,
      permissions,
    },
    ...deriveModuleAccess(permissions, role.dataScope, role.tier === ROLE_TIERS.SUPER_ADMIN),
  };
}

export type CurrentUser = ReturnType<typeof toCurrentUser>;

/**
 * Fresh read for `/users/me`, so deactivation or a role change applies at once instead of waiting
 * for the access token to expire.
 */
export async function loadCurrentUser(userId: string): Promise<CurrentUser> {
  const user = await User.findById(userId).lean();
  if (!user || !user.isActive) {
    throw new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Account is not active.');
  }
  const role = await Role.findById(user.roleId).lean();
  if (!role || !role.isActive) {
    throw new AppError(403, ERROR_CODES.FORBIDDEN, 'Assigned role is missing or inactive.');
  }
  return toCurrentUser(user, role);
}
