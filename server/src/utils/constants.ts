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

/** Stages a user may set by hand. `booked` is set only by accepting a quotation (step B rule 1). */
export const MANUAL_LEAD_STAGES = LEAD_STAGES.filter((s) => s !== 'booked') as Exclude<LeadStage, 'booked'>[];

export const LEAD_SOURCES = [
  'phone',
  'whatsapp',
  'instagram',
  'website',
  'facebook',
  'walk_in',
  'referral',
  'partner',
  'google_ads',
  'property_portal',
] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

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

export const ITEM_TYPES = ['material', 'labour', 'service'] as const;
export type ItemType = (typeof ITEM_TYPES)[number];

/** [PLACEHOLDER] Default GST rate when an item has none (18%). Needs accountant sign-off. */
export const DEFAULT_GST_RATE_BPS = 1800;

/** Indian GST state code: two digits, e.g. "27" (Maharashtra). */
export const GST_STATE_CODE_PATTERN = /^\d{2}$/;

export const SUPPLY_TYPES = ['intra_state', 'inter_state'] as const;
export type SupplyType = (typeof SUPPLY_TYPES)[number];

export const LEAD_ACTIVITY_TYPES = [
  'call',
  'note',
  'whatsapp',
  'email',
  'site_visit',
  'follow_up',
  'stage_change',
  'assignment',
] as const;
export type LeadActivityType = (typeof LEAD_ACTIVITY_TYPES)[number];

/** Types a user can schedule as a follow-up (quotation_expiry is derived on read, never stored). */
export const FOLLOW_UP_TYPES = ['follow_up_call', 'site_visit', 'whatsapp_template'] as const;
export type FollowUpType = (typeof FOLLOW_UP_TYPES)[number];

export const MILESTONE_STATUSES = ['upcoming', 'in_progress', 'completed'] as const;
export type MilestoneStatus = (typeof MILESTONE_STATUSES)[number];

export const GATEWAY_EVENT_PROCESSING_STATUSES = [
  'received',
  'processed',
  'duplicate',
  'failed',
  'rejected_signature',
] as const;
export type GatewayEventProcessingStatus = (typeof GATEWAY_EVENT_PROCESSING_STATUSES)[number];

export const MESSAGE_CHANNELS = ['whatsapp'] as const;
export type MessageChannel = (typeof MESSAGE_CHANNELS)[number];

export const MESSAGE_DIRECTIONS = ['inbound', 'outbound'] as const;
export type MessageDirection = (typeof MESSAGE_DIRECTIONS)[number];

export const MESSAGE_DELIVERY_STATUSES = ['queued', 'sent', 'delivered', 'read', 'failed'] as const;
export type MessageDeliveryStatus = (typeof MESSAGE_DELIVERY_STATUSES)[number];

/** Payment gateway adapters. `mock` is development-only (refused when NODE_ENV=production). */
export const PAYMENT_PROVIDERS = ['none', 'mock'] as const;
export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];

/** WhatsApp adapters. `mock` is development-only (refused when NODE_ENV=production). */
export const WHATSAPP_PROVIDERS = ['none', 'mock'] as const;
export type WhatsappProvider = (typeof WHATSAPP_PROVIDERS)[number];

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
