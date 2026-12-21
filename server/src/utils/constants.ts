export const CURRENCY = 'INR' as const;

export const ROLE_TIERS = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  STAFF: 'STAFF',
} as const;
export type RoleTier = (typeof ROLE_TIERS)[keyof typeof ROLE_TIERS];

export const DATA_SCOPES = {
  ALL: 'ALL',
  DEPARTMENT: 'DEPARTMENT',
  PROJECT: 'PROJECT',
  OWN: 'OWN',
} as const;
export type DataScope = (typeof DATA_SCOPES)[keyof typeof DATA_SCOPES];

export const PERMISSION_ACTIONS = [
  'view',
  'create',
  'edit',
  'approve',
  'delete',
  'export',
] as const;
export type PermissionAction = (typeof PERMISSION_ACTIONS)[number];

export const MODULES = [
  'dashboard',
  'leads',
  'inbox',
  'customers',
  'quotations',
  'projects',
  'procurement',
  'inventory',
  'invoices',
  'payments',
  'expenses',
  'accounting',
  'hr',
  'reports',
  'roles',
  'audit',
  'settings',
] as const;
export type ModuleCode = (typeof MODULES)[number];

export const LEAD_STAGES = [
  'new',
  'contacted',
  'site_visit_scheduled',
  'site_visit_done',
  'quotation_sent',
  'negotiation',
  'booked',
  'lost',
] as const;
export type LeadStage = (typeof LEAD_STAGES)[number];

export const QUOTATION_STATUSES = [
  'draft',
  'pending_approval',
  'sent',
  'viewed',
  'accepted',
  'rejected',
  'expired',
] as const;
export type QuotationStatus = (typeof QUOTATION_STATUSES)[number];

export const INVOICE_TYPES = [
  'tax_invoice',
  'proforma',
  'advance',
  'milestone',
  'ra_bill',
  'credit_note',
  'debit_note',
  'payment_receipt',
  'vendor_bill',
] as const;
export type InvoiceType = (typeof INVOICE_TYPES)[number];

export const INVOICE_STATUSES = [
  'draft',
  'approved',
  'sent',
  'partly_paid',
  'paid',
  'overdue',
  'cancelled',
] as const;
export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export const APPROVAL_STATUSES = [
  'not_required',
  'pending',
  'approved',
  'rejected',
] as const;
export type ApprovalStatus = (typeof APPROVAL_STATUSES)[number];

export const POSTING_STATUSES = ['unposted', 'posted', 'reversed'] as const;
export type PostingStatus = (typeof POSTING_STATUSES)[number];

export const JOURNAL_STATUSES = [
  'DRAFT',
  'PENDING_APPROVAL',
  'POSTED',
  'REVERSED',
] as const;
export type JournalStatus = (typeof JOURNAL_STATUSES)[number];

export const TRANSACTION_STATUSES = [
  'initiated',
  'pending',
  'success',
  'failed',
  'refunded',
  'reconciled',
] as const;
export type TransactionStatus = (typeof TRANSACTION_STATUSES)[number];

export const STOCK_MOVEMENT_TYPES = [
  'stock_in',
  'stock_out',
  'transfer_out',
  'transfer_in',
  'project_issue',
  'return',
  'wastage',
  'adjustment',
] as const;
export type StockMovementType = (typeof STOCK_MOVEMENT_TYPES)[number];

export const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNAUTHENTICATED: 'UNAUTHENTICATED',
  FORBIDDEN: 'FORBIDDEN',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  RATE_LIMITED: 'RATE_LIMITED',
  INTEGRATION_ERROR: 'INTEGRATION_ERROR',
  PERIOD_LOCKED: 'PERIOD_LOCKED',
  UNBALANCED_JOURNAL: 'UNBALANCED_JOURNAL',
  MAKER_CHECKER_VIOLATION: 'MAKER_CHECKER_VIOLATION',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;
export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];

/**
 * Policy rule limits from PRD/TRD requiring business sign-off before production.
 * No arbitrary approval thresholds are hard-coded here; load thresholds from `approvalpolicies`.
 */
export const MAX_SUPER_ADMINS = 1;
export const MAX_ADMINS = 3; // Confirm with business per PRD §11
