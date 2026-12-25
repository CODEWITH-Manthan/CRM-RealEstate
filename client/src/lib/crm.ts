import type { BadgeTone } from './constants';
import { get, patch, post, qs, type PageMeta } from './api';

// ---------- types (API_CONTRACT §4–§6)

export type LeadStage =
  | 'new'
  | 'contacted'
  | 'site_visit_scheduled'
  | 'site_visit_done'
  | 'quotation_sent'
  | 'negotiation'
  | 'booked'
  | 'lost';

export type LeadSource =
  | 'phone'
  | 'whatsapp'
  | 'instagram'
  | 'website'
  | 'facebook'
  | 'walk_in'
  | 'referral'
  | 'partner'
  | 'google_ads'
  | 'property_portal';

export interface UserRef {
  id: string;
  name: string;
}

export interface LeadListItem {
  id: string;
  leadCode: string;
  name: string;
  phone: string;
  email?: string;
  city?: string;
  propertyType?: string;
  constructionType?: string;
  plotSize?: string;
  budgetPaise?: number;
  source: LeadSource;
  campaign?: string;
  stage: LeadStage;
  score: number;
  tags: string[];
  owner: UserRef | null;
  nextFollowUpAt?: string;
  lastContactedAt?: string;
  customerId?: string;
  createdAt: string;
}

export interface LeadActivity {
  id: string;
  type: string;
  followUpType?: string;
  title: string;
  description?: string;
  dueAt?: string;
  completedAt?: string;
  outcome?: string;
  createdBy: UserRef | null;
  createdAt: string;
}

export interface LeadDetail extends LeadListItem {
  timeline?: string;
  notes?: string;
  lostReason?: string;
  consent: { whatsappOptIn: boolean; recordedAt?: string };
  recentActivities: LeadActivity[];
}

export type FollowUpType = 'follow_up_call' | 'site_visit' | 'whatsapp_template';
export type FollowUpStatus = 'overdue' | 'due_today' | 'scheduled' | 'completed';

export interface FollowUp {
  id: string;
  leadId: string;
  leadCode: string;
  leadName: string;
  type: FollowUpType;
  dueAt: string;
  owner: UserRef | null;
  status: FollowUpStatus;
  note?: string;
}

export interface CustomerListItem {
  id: string;
  customerCode: string;
  name: string;
  contactName?: string;
  phone: string;
  email?: string;
  city?: string;
  stateCode: string;
  gstin?: string;
  activeProjectCount: number;
  billedPaise: number;
  paidPaise: number;
  status: 'active' | 'inactive';
}

export interface CustomerDetail extends CustomerListItem {
  billingAddress?: string;
  siteAddress?: string;
  notes?: string;
  sourceLeadId?: string;
  projects: Array<{
    id: string;
    projectCode: string;
    name: string;
    status: string;
    progressPercentage: number;
    contractValuePaise: number;
  }>;
}

export interface Page<T> {
  items: T[];
  meta: PageMeta;
}

// ---------- labels

export const STAGE_LABELS: Record<LeadStage, string> = {
  new: 'New',
  contacted: 'Contacted',
  site_visit_scheduled: 'Site Visit Scheduled',
  site_visit_done: 'Site Visit Done',
  quotation_sent: 'Quotation Sent',
  negotiation: 'Negotiation',
  booked: 'Booked',
  lost: 'Lost',
};
export const LEAD_STAGES = Object.keys(STAGE_LABELS) as LeadStage[];
/** `booked` is set only by accepting a quotation. */
export const MANUAL_STAGES = LEAD_STAGES.filter((s) => s !== 'booked');

export function stageTone(stage: LeadStage): BadgeTone {
  if (stage === 'booked') return 'success';
  if (stage === 'lost') return 'danger';
  if (stage === 'negotiation' || stage === 'quotation_sent') return 'warning';
  return 'primary';
}

export const SOURCE_LABELS: Record<LeadSource, string> = {
  phone: 'Phone',
  whatsapp: 'WhatsApp',
  instagram: 'Instagram',
  website: 'Website',
  facebook: 'Facebook',
  walk_in: 'Walk-in',
  referral: 'Referral',
  partner: 'Partner',
  google_ads: 'Google Ads',
  property_portal: 'Property Portal',
};
export const LEAD_SOURCES = Object.keys(SOURCE_LABELS) as LeadSource[];

export const FOLLOW_UP_LABELS: Record<FollowUpType, string> = {
  follow_up_call: 'Follow-up call',
  site_visit: 'Site visit',
  whatsapp_template: 'WhatsApp follow-up',
};

export const FOLLOW_UP_STATUS_LABELS: Record<FollowUpStatus, string> = {
  overdue: 'Overdue',
  due_today: 'Due today',
  scheduled: 'Scheduled',
  completed: 'Completed',
};

export function followUpTone(status: FollowUpStatus): BadgeTone {
  if (status === 'overdue') return 'danger';
  if (status === 'due_today') return 'warning';
  if (status === 'completed') return 'success';
  return 'primary';
}

/** GST state codes used in forms (subset; extend as needed). */
export const STATE_CODES: Array<{ code: string; name: string }> = [
  { code: '27', name: 'Maharashtra' },
  { code: '29', name: 'Karnataka' },
  { code: '24', name: 'Gujarat' },
  { code: '07', name: 'Delhi' },
  { code: '33', name: 'Tamil Nadu' },
  { code: '36', name: 'Telangana' },
  { code: '30', name: 'Goa' },
  { code: '09', name: 'Uttar Pradesh' },
  { code: '08', name: 'Rajasthan' },
  { code: '23', name: 'Madhya Pradesh' },
];

export function formatDateTime(iso?: string): string {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(iso));
}

/** `<input type="datetime-local">` value → ISO string with offset. */
export function localInputToIso(value: string): string {
  return new Date(value).toISOString();
}

/** Rupees typed in a form → integer paise (no floating-point money in requests). */
export function rupeesToPaise(value: string): number | undefined {
  const clean = value.replace(/[,\s₹]/g, '');
  if (!clean) return undefined;
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return Number.NaN;
  const [whole, fraction = ''] = clean.split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}

// ---------- API calls

const page = <T>(res: { data: T[]; meta: PageMeta | null }): Page<T> => ({
  items: res.data,
  meta: res.meta ?? { page: 1, limit: res.data.length, total: res.data.length, totalPages: 1 },
});

export interface LeadFilters {
  page?: number;
  limit?: number;
  search?: string;
  stage?: string;
  source?: string;
  ownerId?: string;
}

export const crmApi = {
  listLeads: async (filters: LeadFilters) => page(await get<LeadListItem[]>(`/leads${qs({ ...filters })}`)),
  getLead: async (id: string) => (await get<LeadDetail>(`/leads/${id}`)).data,
  createLead: async (body: Record<string, unknown>) => (await post<LeadDetail>('/leads', body)).data,
  updateLead: async (id: string, body: Record<string, unknown>) => (await patch<LeadDetail>(`/leads/${id}`, body)).data,
  changeStage: async (id: string, body: { stage: LeadStage; lostReason?: string; note?: string }) =>
    (await patch<LeadDetail>(`/leads/${id}/stage`, body)).data,
  assignLead: async (id: string, ownerId: string) => (await post<LeadDetail>(`/leads/${id}/assign`, { ownerId })).data,
  assignees: async () => (await get<Array<UserRef & { designation?: string }>>('/leads/assignees')).data,
  addActivity: async (id: string, body: { type: string; title: string; description?: string }) =>
    (await post<LeadActivity>(`/leads/${id}/activities`, body)).data,
  scheduleFollowUp: async (id: string, body: { type: FollowUpType; dueAt: string; note?: string }) =>
    (await post<FollowUp>(`/leads/${id}/follow-ups`, body)).data,
  convertLead: async (id: string, body: Record<string, unknown>) =>
    (await post<{ lead: LeadDetail; customer: CustomerDetail }>(`/leads/${id}/convert`, body)).data,

  listFollowUps: async (filters: { from?: string; to?: string; status?: string; page?: number; limit?: number }) =>
    page(await get<FollowUp[]>(`/follow-ups${qs({ ...filters })}`)),
  completeFollowUp: async (id: string, outcome?: string) =>
    (await patch<FollowUp>(`/follow-ups/${id}/complete`, outcome ? { outcome } : {})).data,

  listCustomers: async (filters: { page?: number; limit?: number; search?: string }) =>
    page(await get<CustomerListItem[]>(`/customers${qs({ ...filters })}`)),
  getCustomer: async (id: string) => (await get<CustomerDetail>(`/customers/${id}`)).data,
  createCustomer: async (body: Record<string, unknown>) => (await post<CustomerDetail>('/customers', body)).data,
  updateCustomer: async (id: string, body: Record<string, unknown>) =>
    (await patch<CustomerDetail>(`/customers/${id}`, body)).data,
};
