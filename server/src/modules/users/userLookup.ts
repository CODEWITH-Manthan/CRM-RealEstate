import { Role, User } from '../../models';
import type { AuthenticatedUser } from '../../middleware/auth';
import { AppError } from '../../utils/AppError';
import { DATA_SCOPES, ERROR_CODES, ROLE_TIERS, type ModuleCode, type PermissionAction } from '../../utils/constants';

export interface UserRef {
  id: string;
  name: string;
}

/** Names for a set of user ids in one query (avoids one lookup per list row). */
export async function userRefs(ids: ReadonlyArray<unknown>): Promise<Map<string, UserRef>> {
  const unique = [...new Set(ids.filter(Boolean).map(String))];
  if (unique.length === 0) return new Map();
  const users = await User.find({ _id: { $in: unique } }).select('name').lean();
  return new Map(users.map((u) => [String(u._id), { id: String(u._id), name: u.name }]));
}

export function refOf(map: Map<string, UserRef>, id: unknown): UserRef | null {
  return id ? (map.get(String(id)) ?? null) : null;
}

/**
 * Who a record can be assigned to (step B rule 2): an active user whose role may `action` on
 * `module`. Unless the actor sees ALL records (or is Super Admin), the target must be in the
 * actor's own department.
 */
export async function resolveAssignee(
  actor: AuthenticatedUser,
  targetUserId: string,
  module: ModuleCode,
  actions: PermissionAction[],
): Promise<{ id: string; departmentId?: string }> {
  const target = await User.findById(targetUserId).select('isActive roleId departmentId').lean();
  const role = target ? await Role.findById(target.roleId).select('tier isActive permissions').lean() : null;
  const allowed =
    role?.tier === ROLE_TIERS.SUPER_ADMIN ||
    Boolean(role?.permissions.find((p) => p.module === module)?.actions.some((a) => actions.includes(a)));
  if (!target || !target.isActive || !role?.isActive || !allowed) {
    throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'The selected user cannot be assigned this record.', [
      { field: 'ownerId', message: 'Must be an active user who can work on this module' },
    ]);
  }
  const actorSeesAll = actor.roleTier === ROLE_TIERS.SUPER_ADMIN || actor.dataScope === DATA_SCOPES.ALL;
  const targetDepartment = target.departmentId ? String(target.departmentId) : undefined;
  if (!actorSeesAll && targetDepartment !== actor.departmentId) {
    throw new AppError(403, ERROR_CODES.FORBIDDEN, 'You can only assign to users in your own department.');
  }
  return { id: String(target._id), departmentId: targetDepartment };
}

/**
 * Users the actor may assign `module` records to (same rule as `resolveAssignee`): active users
 * whose role can create or edit the module, limited to the actor's department unless they see ALL.
 */
export async function listAssignees(
  actor: AuthenticatedUser,
  module: ModuleCode,
  actions: PermissionAction[],
): Promise<Array<UserRef & { designation?: string }>> {
  const roles = await Role.find({
    isActive: true,
    $or: [{ tier: ROLE_TIERS.SUPER_ADMIN }, { permissions: { $elemMatch: { module, actions: { $in: actions } } } }],
  })
    .select('_id')
    .lean();
  const actorSeesAll = actor.roleTier === ROLE_TIERS.SUPER_ADMIN || actor.dataScope === DATA_SCOPES.ALL;
  const users = await User.find({
    isActive: true,
    roleId: { $in: roles.map((r) => r._id) },
    ...(actorSeesAll ? {} : { departmentId: actor.departmentId ?? null }),
  })
    .select('name designation')
    .sort({ name: 1 })
    .limit(200)
    .lean();
  return users.map((u) => ({ id: String(u._id), name: u.name, designation: u.designation }));
}
