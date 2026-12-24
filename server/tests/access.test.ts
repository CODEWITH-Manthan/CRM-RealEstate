import { describe, expect, it } from 'vitest';
import { CLIENT_MODULES, buildRoleMatrix, deriveModuleAccess, moduleLevel } from '../src/modules/users/access';
import { ROLES, demoEmail, permissionsFor } from '../src/seed/accessData';
import { DATA_SCOPES, MAX_ADMINS, ROLE_TIERS } from '../src/utils/constants';

const role = (code: string) => {
  const found = ROLES.find((r) => r.code === code);
  if (!found) throw new Error(`no role ${code}`);
  return found;
};
const accessOf = (code: string) => {
  const r = role(code);
  return deriveModuleAccess(permissionsFor(r), r.dataScope, r.tier === ROLE_TIERS.SUPER_ADMIN);
};

describe('moduleLevel (API_CONTRACT §2.3)', () => {
  it('applies the rules in order', () => {
    const { ALL, OWN } = DATA_SCOPES;
    expect(moduleLevel([], ALL)).toBe('No Access');
    expect(moduleLevel(['create', 'edit'], ALL)).toBe('No Access'); // no view
    expect(moduleLevel(['view', 'create', 'edit', 'approve', 'delete', 'export'], OWN)).toBe('Full');
    expect(moduleLevel(['view', 'approve'], OWN)).toBe('Approve');
    expect(moduleLevel(['view', 'edit'], OWN)).toBe('Own');
    expect(moduleLevel(['view', 'create'], ALL)).toBe('Edit');
    expect(moduleLevel(['view', 'export'], ALL)).toBe('View');
  });
});

describe('seeded role table', () => {
  it('has exactly the 14 client role codes, unique', () => {
    expect(ROLES.map((r) => r.code).sort()).toEqual(
      [
        'accountant', 'admin_fin', 'admin_ops', 'admin_sales', 'fin_mgr', 'hr_mgr', 'hr_staff',
        'proc_mgr', 'proj_mgr', 'sales_exec', 'sales_mgr', 'site_sup', 'storekeeper', 'super_admin',
      ].sort(),
    );
    expect(new Set(ROLES.map((r) => r.name)).size).toBe(ROLES.length);
  });

  it('respects the admin limits (1 Super Admin, at most 3 Admins)', () => {
    expect(ROLES.filter((r) => r.tier === ROLE_TIERS.SUPER_ADMIN)).toHaveLength(1);
    expect(ROLES.filter((r) => r.tier === ROLE_TIERS.ADMIN).length).toBeLessThanOrEqual(MAX_ADMINS);
  });

  it('gives every role the dashboard', () => {
    for (const r of ROLES) expect(accessOf(r.code).navModules, r.code).toContain('dashboard');
  });

  it('gives admins Full only in their own area', () => {
    const fin = accessOf('admin_fin');
    expect(fin.moduleLevels.invoices).toBe('Full');
    expect(fin.moduleLevels.leads).toBe('No Access');
    expect(fin.moduleLevels.roles).toBe('View');
    expect(accessOf('admin_sales').moduleLevels.calendar).toBe('Full'); // calendar uses leads
  });

  it('shows Own for a sales executive and hides finance', () => {
    const exec = accessOf('sales_exec');
    expect(exec.moduleLevels.leads).toBe('Own');
    expect(exec.moduleLevels.customers).toBe('Own');
    expect(exec.navModules).not.toContain('accounting');
    expect(exec.navModules).not.toContain('invoices');
  });

  it('keeps payroll approval with finance, not HR (maker-checker)', () => {
    expect(accessOf('fin_mgr').moduleLevels.hr).toBe('Approve');
    expect(accessOf('hr_mgr').moduleLevels.hr).toBe('Edit');
    expect(accessOf('hr_staff').moduleLevels.hr).toBe('Edit');
  });

  it('shows the Super Admin as Full on every client module', () => {
    const levels = accessOf('super_admin').moduleLevels;
    for (const m of CLIENT_MODULES) expect(levels[m], m).toBe('Full');
  });

  it('uses reserved .test demo emails', () => {
    expect(demoEmail('sales_exec')).toBe('sales_exec@buildcore.test');
  });
});

describe('buildRoleMatrix', () => {
  it('returns one level per role for each module row', () => {
    const roles = ROLES.map((r) => ({ ...r, permissions: permissionsFor(r) }));
    const matrix = buildRoleMatrix(roles);
    expect(matrix.roles).toHaveLength(14);
    for (const row of matrix.rows) expect(row.levels).toHaveLength(14);
    const leads = matrix.rows.find((r) => r.module === 'leads')!;
    expect(leads.levels[matrix.roles.findIndex((r) => r.code === 'sales_mgr')]).toBe('Approve');
  });
});
