import { describe, expect, it } from 'vitest';
import {
  assertDifferentApprover,
  buildScopeFilter,
  hasModulePermission,
  type AuthenticatedUser,
} from '../src/middleware/auth';
import { assertAdminHierarchyLimits } from '../src/modules/users/users.routes';
import { DATA_SCOPES, ROLE_TIERS } from '../src/utils/constants';

const salesExec: AuthenticatedUser = {
  id: 'user-sales-1',
  email: 'neha@example.com',
  name: 'Neha',
  roleId: 'role-sales',
  roleCode: 'sales_exec',
  roleTier: ROLE_TIERS.STAFF,
  departmentId: 'dept-sales',
  assignedProjectIds: ['prj-1'],
  dataScope: DATA_SCOPES.OWN,
  permissions: [{ module: 'leads', actions: ['view', 'create', 'edit'] }],
  sessionVersion: 1,
};

const superAdmin: AuthenticatedUser = {
  ...salesExec,
  id: 'user-super-1',
  roleTier: ROLE_TIERS.SUPER_ADMIN,
  dataScope: DATA_SCOPES.ALL,
  permissions: [],
};

describe('RBAC & maker-checker invariants', () => {
  it('enforces module permissions and grants Super Admin full access', () => {
    expect(hasModulePermission(salesExec, 'leads', 'view')).toBe(true);
    expect(hasModulePermission(salesExec, 'leads', 'approve')).toBe(false);
    expect(hasModulePermission(salesExec, 'accounting', 'view')).toBe(false);
    expect(hasModulePermission(superAdmin, 'accounting', 'approve')).toBe(true);
  });

  it('applies record scoping and denies by default when no scope field matches', () => {
    expect(buildScopeFilter(salesExec, { ownerField: 'ownerId' })).toEqual({ ownerId: 'user-sales-1' });
    expect(buildScopeFilter(salesExec)).toEqual({ _id: null });
    expect(buildScopeFilter(superAdmin, { ownerField: 'ownerId' })).toEqual({});
  });

  it('blocks self-approval (maker-checker)', () => {
    expect(() => assertDifferentApprover('user-1', 'user-1')).toThrow(/Maker-checker/);
    expect(() => assertDifferentApprover('user-1', 'user-2')).not.toThrow();
  });

  it('enforces Super Admin and Admin count limits', () => {
    expect(() =>
      assertAdminHierarchyLimits({
        targetRoleTier: ROLE_TIERS.SUPER_ADMIN,
        currentSuperAdminCount: 1,
        currentAdminCount: 0,
      }),
    ).toThrow(/one Super Admin/);
    expect(() =>
      assertAdminHierarchyLimits({
        targetRoleTier: ROLE_TIERS.ADMIN,
        currentSuperAdminCount: 1,
        currentAdminCount: 3,
      }),
    ).toThrow(/Maximum of 3 Admin/);
  });
});
