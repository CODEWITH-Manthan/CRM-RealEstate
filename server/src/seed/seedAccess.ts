import bcrypt from 'bcryptjs';
import { AuditLog, Department, Role, User } from '../models';
import { assertAdminHierarchyLimits } from '../modules/users/users.routes';
import { ROLE_TIERS } from '../utils/constants';
import { DEPARTMENTS, ROLES, demoEmail, permissionsFor } from './accessData';

const BCRYPT_ROUNDS = 12;

export interface SeedAccessResult {
  departments: { created: number; updated: number };
  roles: { created: number; updated: number };
  users: { created: number; updated: number };
}

/**
 * Development seed: departments, the 14 roles and one demo user per role.
 * Idempotent: records are matched by department code, role code and user email, then updated in
 * place, so running it twice creates nothing twice. Demo passwords are reset to `password` each run.
 * Refuses to run in production.
 */
export async function seedAccess(options: { password: string; nodeEnv: string }): Promise<SeedAccessResult> {
  if (options.nodeEnv === 'production') {
    throw new Error('Demo access seeding is disabled when NODE_ENV=production.');
  }
  if (options.password.length < 8) {
    throw new Error('DEMO_PASSWORD must be at least 8 characters.');
  }

  const result: SeedAccessResult = {
    departments: { created: 0, updated: 0 },
    roles: { created: 0, updated: 0 },
    users: { created: 0, updated: 0 },
  };
  const count = (bucket: { created: number; updated: number }, existed: boolean) => {
    bucket[existed ? 'updated' : 'created'] += 1;
  };

  const departmentIds = new Map<string, unknown>();
  for (const dept of DEPARTMENTS) {
    const existed = Boolean(await Department.exists({ code: dept.code }));
    const doc = await Department.findOneAndUpdate(
      { code: dept.code },
      { $set: { name: dept.name, isActive: true } },
      { upsert: true, returnDocument: 'after', runValidators: true },
    );
    departmentIds.set(dept.code, doc._id);
    count(result.departments, existed);
  }

  const passwordHash = await bcrypt.hash(options.password, BCRYPT_ROUNDS);

  for (const role of ROLES) {
    const roleExisted = Boolean(await Role.exists({ code: role.code }));
    const roleDoc = await Role.findOneAndUpdate(
      { code: role.code },
      {
        $set: {
          name: role.name,
          tier: role.tier,
          dataScope: role.dataScope,
          permissions: permissionsFor(role),
          isSystemRole: true,
          isActive: true,
        },
      },
      { upsert: true, returnDocument: 'after', runValidators: true },
    );
    count(result.roles, roleExisted);

    const email = demoEmail(role.code);
    const userExisted = Boolean(await User.exists({ email }));
    if (!userExisted && (role.tier === ROLE_TIERS.SUPER_ADMIN || role.tier === ROLE_TIERS.ADMIN)) {
      const tierRoleIds = await Role.find({ tier: role.tier }).distinct('_id');
      const tierCount = await User.countDocuments({ roleId: { $in: tierRoleIds }, isActive: true });
      assertAdminHierarchyLimits({
        targetRoleTier: role.tier,
        currentSuperAdminCount: role.tier === ROLE_TIERS.SUPER_ADMIN ? tierCount : 0,
        currentAdminCount: role.tier === ROLE_TIERS.ADMIN ? tierCount : 0,
      });
    }

    await User.findOneAndUpdate(
      { email },
      {
        $set: {
          name: role.demoUser.name,
          designation: role.demoUser.designation,
          roleId: roleDoc._id,
          departmentId: departmentIds.get(role.departmentCode),
          passwordHash,
          isActive: true,
        },
        // A password reset must end existing sessions (refresh tokens carry sessionVersion).
        $inc: { sessionVersion: 1 },
      },
      { upsert: true, returnDocument: 'after', runValidators: true },
    );
    count(result.users, userExisted);
  }

  await AuditLog.create({
    action: 'SEED_DEMO_ACCESS',
    module: 'settings',
    entityType: 'Role',
    reason: `Seeded ${ROLES.length} roles and demo users`,
    sensitiveAccess: false,
  });

  return result;
}
