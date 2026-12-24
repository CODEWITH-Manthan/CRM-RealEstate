import {
  DATA_SCOPES,
  PERMISSION_ACTIONS,
  type DataScope,
  type ModuleCode,
  type PermissionAction,
} from '../../utils/constants';

/** Display levels used by the client (`PermLevel` in client/src/lib/constants.ts). */
export const PERMISSION_LEVELS = ['Full', 'Approve', 'Edit', 'Own', 'View', 'No Access'] as const;
export type PermissionLevel = (typeof PERMISSION_LEVELS)[number];

/**
 * Client navigation module → server permission module (API_CONTRACT §2.2).
 * Several client screens share one server module (e.g. calendar uses leads permissions).
 */
export const CLIENT_MODULE_MAP = {
  dashboard: 'dashboard',
  leads: 'leads',
  calendar: 'leads',
  customers: 'customers',
  quotations: 'quotations',
  projects: 'projects',
  'daily-progress': 'projects',
  procurement: 'procurement',
  vendors: 'procurement',
  inventory: 'inventory',
  invoices: 'invoices',
  payments: 'payments',
  expenses: 'expenses',
  accounting: 'accounting',
  hr: 'hr',
  reports: 'reports',
  roles: 'roles',
} as const satisfies Record<string, ModuleCode>;
export type ClientModule = keyof typeof CLIENT_MODULE_MAP;
export const CLIENT_MODULES = Object.keys(CLIENT_MODULE_MAP) as ClientModule[];

export interface PermissionEntry {
  module: ModuleCode;
  actions: PermissionAction[];
}

/**
 * API_CONTRACT §2.3: derive the display level of one module from the role's actions and data scope.
 * Rules apply in order; the first match wins.
 */
export function moduleLevel(actions: readonly PermissionAction[], dataScope: DataScope): PermissionLevel {
  if (!actions.includes('view')) return 'No Access';
  if (PERMISSION_ACTIONS.every((action) => actions.includes(action))) return 'Full';
  if (actions.includes('approve')) return 'Approve';
  const writes = actions.includes('create') || actions.includes('edit');
  if (writes && dataScope === DATA_SCOPES.OWN) return 'Own';
  if (writes) return 'Edit';
  return 'View';
}

function actionsFor(permissions: readonly PermissionEntry[], module: ModuleCode): PermissionAction[] {
  return permissions.find((p) => p.module === module)?.actions ?? [];
}

/** Level per client module, plus the client modules the user may open (`navModules`). */
export function deriveModuleAccess(
  permissions: readonly PermissionEntry[],
  dataScope: DataScope,
  isSuperAdmin = false,
): { moduleLevels: Record<ClientModule, PermissionLevel>; navModules: ClientModule[] } {
  const moduleLevels = {} as Record<ClientModule, PermissionLevel>;
  for (const clientModule of CLIENT_MODULES) {
    // Super Admin passes every server check (requirePermission), so show it as Full everywhere.
    moduleLevels[clientModule] = isSuperAdmin
      ? 'Full'
      : moduleLevel(actionsFor(permissions, CLIENT_MODULE_MAP[clientModule]), dataScope);
  }
  const navModules = CLIENT_MODULES.filter((m) => moduleLevels[m] !== 'No Access');
  return { moduleLevels, navModules };
}

/** Row labels for the Roles & Permissions screen (`GET /roles/matrix`), in display order. */
export const MATRIX_MODULE_LABELS: ReadonlyArray<[ModuleCode, string]> = [
  ['dashboard', 'Dashboard'],
  ['leads', 'Leads & CRM'],
  ['inbox', 'Inbox'],
  ['customers', 'Customers'],
  ['quotations', 'Quotations'],
  ['projects', 'Projects & Budgets'],
  ['expenses', 'Site Expenses'],
  ['procurement', 'Purchase Orders'],
  ['inventory', 'Inventory & Stores'],
  ['invoices', 'Invoices'],
  ['payments', 'Payments & Gateway'],
  ['accounting', 'Ledgers & Journal'],
  ['hr', 'Payroll & HR'],
  ['reports', 'Analytics & Reports'],
  ['roles', 'Roles & Permissions'],
  ['audit', 'Audit Log'],
  ['settings', 'Settings'],
];

/** API_CONTRACT §2 `GET /roles/matrix`: one row per module, one level per role (same order as `roles`). */
export function buildRoleMatrix(
  roles: ReadonlyArray<{ code: string; name: string; tier: string; dataScope: DataScope; permissions: PermissionEntry[] }>,
) {
  return {
    roles: roles.map((r) => ({ code: r.code, name: r.name })),
    rows: MATRIX_MODULE_LABELS.map(([module, label]) => ({
      module,
      label,
      levels: roles.map((r) =>
        r.tier === 'SUPER_ADMIN' ? ('Full' as PermissionLevel) : moduleLevel(actionsFor(r.permissions, module), r.dataScope),
      ),
    })),
  };
}
