export type RoleId =
  | 'super_admin'
  | 'admin_ops'
  | 'admin_fin'
  | 'admin_sales'
  | 'sales_mgr'
  | 'fin_mgr'
  | 'proj_mgr'
  | 'proc_mgr'
  | 'hr_mgr'
  | 'accountant'
  | 'sales_exec'
  | 'site_sup'
  | 'storekeeper'
  | 'hr_staff';

export type PermLevel = 'Full' | 'Approve' | 'Edit' | 'Own' | 'View' | 'No Access';

export interface RoleProfile {
  id: RoleId;
  label: string;
  name: string;
  initials: string;
  tier: string;
  modules: 'all' | string[];
  perms: Record<string, PermLevel>;
}

export const ROLE_PROFILES: RoleProfile[] = [
  {
    id: 'super_admin',
    label: 'Super Admin',
    name: 'Arjun Mehta',
    initials: 'AM',
    tier: 'Tier 1 • Super Admin',
    modules: 'all',
    perms: {
      leads: 'Full',
      customers: 'Full',
      quotations: 'Full',
      projects: 'Full',
      invoices: 'Full',
      accounting: 'Full',
      procurement: 'Full',
      reports: 'Full',
      roles: 'Full',
    },
  },
  {
    id: 'admin_ops',
    label: 'Admin 1 — Operations',
    name: 'Vikram Sethi',
    initials: 'VS',
    tier: 'Tier 2 • Admin (Ops)',
    modules: ['dashboard', 'projects', 'daily-progress', 'procurement', 'inventory', 'vendors', 'reports', 'roles'],
    perms: {
      leads: 'Edit',
      customers: 'Edit',
      quotations: 'Approve',
      projects: 'Approve',
      invoices: 'Approve',
      accounting: 'View',
      procurement: 'Approve',
      reports: 'Edit',
      roles: 'View',
    },
  },
  {
    id: 'admin_fin',
    label: 'Admin 2 — Finance',
    name: 'Meenakshi Iyer',
    initials: 'MI',
    tier: 'Tier 2 • Admin (Finance)',
    modules: ['dashboard', 'invoices', 'payments', 'expenses', 'accounting', 'hr', 'reports', 'roles'],
    perms: {
      leads: 'No Access',
      customers: 'View',
      quotations: 'View',
      projects: 'View',
      invoices: 'Approve',
      accounting: 'Approve',
      procurement: 'View',
      reports: 'Edit',
      roles: 'View',
    },
  },
  {
    id: 'admin_sales',
    label: 'Admin 3 — Sales',
    name: 'Kabir Malhotra',
    initials: 'KM',
    tier: 'Tier 2 • Admin (Sales)',
    modules: ['dashboard', 'leads', 'customers', 'quotations', 'calendar', 'projects', 'reports', 'roles'],
    perms: {
      leads: 'Full',
      customers: 'Full',
      quotations: 'Approve',
      projects: 'View',
      invoices: 'View',
      accounting: 'No Access',
      procurement: 'No Access',
      reports: 'Edit',
      roles: 'View',
    },
  },
  {
    id: 'sales_mgr',
    label: 'Sales Manager',
    name: 'Rohan Kapoor',
    initials: 'RK',
    tier: 'Tier 3 • Dept Manager',
    modules: ['dashboard', 'leads', 'customers', 'quotations', 'calendar', 'projects', 'reports'],
    perms: {
      leads: 'Full',
      customers: 'Full',
      quotations: 'Approve',
      projects: 'View',
      invoices: 'View',
      accounting: 'No Access',
      procurement: 'No Access',
      reports: 'Edit',
      roles: 'No Access',
    },
  },
  {
    id: 'fin_mgr',
    label: 'Finance Manager',
    name: 'Ananya Iyer',
    initials: 'AI',
    tier: 'Tier 3 • Dept Manager',
    modules: ['dashboard', 'invoices', 'payments', 'expenses', 'accounting', 'hr', 'reports'],
    perms: {
      leads: 'No Access',
      customers: 'View',
      quotations: 'View',
      projects: 'View',
      invoices: 'Approve',
      accounting: 'Approve',
      procurement: 'View',
      reports: 'Edit',
      roles: 'No Access',
    },
  },
  {
    id: 'proj_mgr',
    label: 'Project Manager',
    name: 'Karthik Nair',
    initials: 'KN',
    tier: 'Tier 3 • Dept Manager',
    modules: ['dashboard', 'projects', 'daily-progress', 'procurement', 'inventory', 'reports'],
    perms: {
      leads: 'No Access',
      customers: 'No Access',
      quotations: 'View',
      projects: 'Edit',
      invoices: 'View',
      accounting: 'No Access',
      procurement: 'Approve',
      reports: 'Edit',
      roles: 'No Access',
    },
  },
  {
    id: 'sales_exec',
    label: 'Sales Executive',
    name: 'Neha Sharma',
    initials: 'NS',
    tier: 'Tier 4 • Staff',
    modules: ['dashboard', 'leads', 'customers', 'quotations', 'calendar'],
    perms: {
      leads: 'Own',
      customers: 'Own',
      quotations: 'Own',
      projects: 'No Access',
      invoices: 'No Access',
      accounting: 'No Access',
      procurement: 'No Access',
      reports: 'Own',
      roles: 'No Access',
    },
  },
];

export interface NavItem {
  label: string;
  to: string;
  module: string;
  icon: string;
  badge?: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Workspace',
    items: [
      { label: 'Dashboard', to: '/dashboard', module: 'dashboard', icon: 'LayoutDashboard' },
      { label: 'Leads & CRM', to: '/leads', module: 'leads', icon: 'UserSearch', badge: '14' },
      { label: 'Customers', to: '/customers', module: 'customers', icon: 'Users' },
      { label: 'Deals & Quotations', to: '/quotations', module: 'quotations', icon: 'FileText' },
      { label: 'Calendar & Follow-ups', to: '/calendar', module: 'calendar', icon: 'Calendar' },
    ],
  },
  {
    label: 'Operations',
    items: [
      { label: 'Projects & Budgets', to: '/projects', module: 'projects', icon: 'Building2' },
      { label: 'Daily Progress', to: '/daily-progress', module: 'daily-progress', icon: 'ClipboardCheck' },
      { label: 'Procurement & POs', to: '/procurement', module: 'procurement', icon: 'ShoppingCart' },
      { label: 'Inventory & Stores', to: '/inventory', module: 'inventory', icon: 'Boxes' },
      { label: 'Vendors & Contractors', to: '/vendors', module: 'vendors', icon: 'Truck' },
    ],
  },
  {
    label: 'Finance',
    items: [
      { label: 'Invoices & Payments', to: '/invoices', module: 'invoices', icon: 'Receipt' },
      { label: 'Ledgers & Accounting', to: '/finance', module: 'accounting', icon: 'Landmark' },
    ],
  },
  {
    label: 'Management',
    items: [
      { label: 'Payroll & HR', to: '/hr', module: 'hr', icon: 'BadgeIndianRupee' },
      { label: 'Analytics & Reports', to: '/reports', module: 'reports', icon: 'BarChart3' },
      { label: 'Roles & Permissions', to: '/roles', module: 'roles', icon: 'ShieldCheck' },
    ],
  },
];

export type BadgeTone = 'success' | 'primary' | 'warning' | 'danger' | 'neutral';

export function statusBadgeClasses(tone: BadgeTone): string {
  switch (tone) {
    case 'success':
      return 'bg-success-container text-on-success-container';
    case 'primary':
      return 'bg-primary-container text-on-primary-container';
    case 'warning':
      return 'bg-warning-container text-on-warning-container';
    case 'danger':
      return 'bg-danger-container text-on-danger-container';
    default:
      return 'bg-surface-elevated text-on-surface-muted border border-outline';
  }
}
