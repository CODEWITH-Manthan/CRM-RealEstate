import {
  DATA_SCOPES,
  MODULES,
  PERMISSION_ACTIONS,
  ROLE_TIERS,
  type DataScope,
  type ModuleCode,
  type PermissionAction,
  type RoleTier,
} from '../utils/constants';
import type { PermissionEntry } from '../modules/users/access';

/**
 * [PLACEHOLDER] Default roles and permissions for the prototype, approved by the user on 2026-12-24.
 * Source: the client's Roles & Permissions preview matrix (PREVIEW_MATRIX_ROWS) and TRD §8.3, with:
 *  - admins Full only within their own area (not on every module);
 *  - storekeeper as a reduced procurement/inventory role;
 *  - hr_mgr and hr_staff sharing the HR column; payroll approval stays with finance.
 * The complete BRD matrix must replace this before production use.
 */

/** Input levels. "Own" is not set here: it is how Edit shows for a role whose data scope is OWN. */
type GrantLevel = 'Full' | 'Approve' | 'Edit' | 'View';

const LEVEL_ACTIONS: Record<GrantLevel, readonly PermissionAction[]> = {
  Full: PERMISSION_ACTIONS,
  Approve: ['view', 'create', 'edit', 'approve', 'export'],
  Edit: ['view', 'create', 'edit'],
  View: ['view'],
};

export interface DepartmentSeed {
  code: string;
  name: string;
}

export const DEPARTMENTS: readonly DepartmentSeed[] = [
  { code: 'EXEC', name: 'Executive' },
  { code: 'OPS', name: 'Operations' },
  { code: 'FIN', name: 'Finance' },
  { code: 'SALES', name: 'Sales' },
  { code: 'PROJ', name: 'Projects' },
  { code: 'PROC', name: 'Procurement' },
  { code: 'HR', name: 'Human Resources' },
];

export interface RoleSeed {
  code: string;
  name: string;
  tier: RoleTier;
  dataScope: DataScope;
  departmentCode: string;
  grants: Partial<Record<ModuleCode, GrantLevel>>;
  demoUser: { name: string; designation: string };
}

const allFull = Object.fromEntries(MODULES.map((m) => [m, 'Full'])) as Record<ModuleCode, GrantLevel>;
const adminOversight = { dashboard: 'View', reports: 'View', roles: 'View', audit: 'View' } as const;

export const ROLES: readonly RoleSeed[] = [
  {
    code: 'super_admin',
    name: 'Super Admin',
    tier: ROLE_TIERS.SUPER_ADMIN,
    dataScope: DATA_SCOPES.ALL,
    departmentCode: 'EXEC',
    grants: allFull,
    demoUser: { name: 'Arjun Mehta', designation: 'Managing Director' },
  },
  {
    code: 'admin_ops',
    name: 'Admin — Operations',
    tier: ROLE_TIERS.ADMIN,
    dataScope: DATA_SCOPES.ALL,
    departmentCode: 'OPS',
    grants: { ...adminOversight, projects: 'Full', procurement: 'Full', inventory: 'Full' },
    demoUser: { name: 'Vikram Sethi', designation: 'VP Operations' },
  },
  {
    code: 'admin_fin',
    name: 'Admin — Finance',
    tier: ROLE_TIERS.ADMIN,
    dataScope: DATA_SCOPES.ALL,
    departmentCode: 'FIN',
    grants: { ...adminOversight, invoices: 'Full', payments: 'Full', expenses: 'Full', accounting: 'Full', hr: 'Full' },
    demoUser: { name: 'Meenakshi Iyer', designation: 'Head of Finance' },
  },
  {
    code: 'admin_sales',
    name: 'Admin — Sales',
    tier: ROLE_TIERS.ADMIN,
    dataScope: DATA_SCOPES.ALL,
    departmentCode: 'SALES',
    grants: { ...adminOversight, leads: 'Full', inbox: 'Full', customers: 'Full', quotations: 'Full', projects: 'View' },
    demoUser: { name: 'Kabir Malhotra', designation: 'Head of Sales' },
  },
  {
    code: 'sales_mgr',
    name: 'Sales Manager',
    tier: ROLE_TIERS.MANAGER,
    dataScope: DATA_SCOPES.DEPARTMENT,
    departmentCode: 'SALES',
    grants: {
      dashboard: 'View',
      leads: 'Approve',
      inbox: 'Approve',
      customers: 'Full',
      quotations: 'Approve',
      projects: 'View',
      invoices: 'View',
      reports: 'Edit',
    },
    demoUser: { name: 'Rohan Kapoor', designation: 'Sales Manager' },
  },
  {
    code: 'sales_exec',
    name: 'Sales Executive',
    tier: ROLE_TIERS.STAFF,
    dataScope: DATA_SCOPES.OWN,
    departmentCode: 'SALES',
    grants: { dashboard: 'View', leads: 'Edit', inbox: 'Edit', customers: 'Edit', quotations: 'Edit', reports: 'Edit' },
    demoUser: { name: 'Neha Sharma', designation: 'Senior Sales Executive' },
  },
  {
    code: 'fin_mgr',
    name: 'Finance Manager',
    tier: ROLE_TIERS.MANAGER,
    dataScope: DATA_SCOPES.ALL,
    departmentCode: 'FIN',
    grants: {
      dashboard: 'View',
      invoices: 'Approve',
      payments: 'Approve',
      accounting: 'Approve',
      expenses: 'Approve',
      hr: 'Approve',
      customers: 'View',
      quotations: 'View',
      projects: 'View',
      procurement: 'View',
      reports: 'Edit',
    },
    demoUser: { name: 'Ananya Iyer', designation: 'Finance Manager' },
  },
  {
    code: 'accountant',
    name: 'Accountant',
    tier: ROLE_TIERS.STAFF,
    dataScope: DATA_SCOPES.ALL,
    departmentCode: 'FIN',
    grants: { dashboard: 'View', invoices: 'Edit', payments: 'Edit', accounting: 'Edit', expenses: 'Edit', reports: 'View' },
    demoUser: { name: 'Pooja Desai', designation: 'Accountant' },
  },
  {
    code: 'proj_mgr',
    name: 'Project Manager',
    tier: ROLE_TIERS.MANAGER,
    dataScope: DATA_SCOPES.PROJECT,
    departmentCode: 'PROJ',
    grants: {
      dashboard: 'View',
      projects: 'Approve',
      expenses: 'Approve',
      procurement: 'Approve',
      inventory: 'Edit',
      quotations: 'View',
      invoices: 'View',
      reports: 'Edit',
    },
    demoUser: { name: 'Karthik Nair', designation: 'Project Manager' },
  },
  {
    code: 'site_sup',
    name: 'Site Supervisor',
    tier: ROLE_TIERS.STAFF,
    dataScope: DATA_SCOPES.PROJECT,
    departmentCode: 'PROJ',
    grants: { dashboard: 'View', projects: 'Edit', expenses: 'Edit', inventory: 'View', reports: 'View' },
    demoUser: { name: 'Ravi Kumar', designation: 'Site Supervisor' },
  },
  {
    code: 'proc_mgr',
    name: 'Procurement Manager',
    tier: ROLE_TIERS.MANAGER,
    dataScope: DATA_SCOPES.ALL,
    departmentCode: 'PROC',
    grants: { dashboard: 'View', procurement: 'Full', inventory: 'Full', reports: 'Edit' },
    demoUser: { name: 'Deepak Rao', designation: 'Procurement Manager' },
  },
  {
    code: 'storekeeper',
    name: 'Storekeeper',
    tier: ROLE_TIERS.STAFF,
    dataScope: DATA_SCOPES.ALL,
    departmentCode: 'PROC',
    grants: { dashboard: 'View', inventory: 'Edit', procurement: 'View' },
    demoUser: { name: 'Manoj Tiwari', designation: 'Storekeeper' },
  },
  {
    code: 'hr_mgr',
    name: 'HR Manager',
    tier: ROLE_TIERS.MANAGER,
    dataScope: DATA_SCOPES.ALL,
    departmentCode: 'HR',
    grants: { dashboard: 'View', hr: 'Edit', reports: 'Edit' },
    demoUser: { name: 'Sunita Menon', designation: 'HR Manager' },
  },
  {
    code: 'hr_staff',
    name: 'HR Executive',
    tier: ROLE_TIERS.STAFF,
    dataScope: DATA_SCOPES.ALL,
    departmentCode: 'HR',
    grants: { dashboard: 'View', hr: 'Edit', reports: 'View' },
    demoUser: { name: 'Farah Khan', designation: 'HR Executive' },
  },
];

/** Demo login email for a role, on the reserved `.test` domain so it can never reach a real inbox. */
export function demoEmail(roleCode: string): string {
  return `${roleCode}@buildcore.test`;
}

/** Expand a role's grants into stored permission entries, in MODULES order. */
export function permissionsFor(role: RoleSeed): PermissionEntry[] {
  return MODULES.flatMap((module) => {
    const level = role.grants[module];
    return level ? [{ module, actions: [...LEVEL_ACTIONS[level]] }] : [];
  });
}
