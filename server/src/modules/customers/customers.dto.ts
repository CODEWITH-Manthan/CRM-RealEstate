/** Fields read from a lean Customer document. PAN is `select: false` and never read here. */
export interface CustomerRecord {
  _id: unknown;
  customerCode: string;
  name: string;
  contactName?: string;
  phone: string;
  email?: string;
  city?: string;
  stateCode: string;
  gstin?: string;
  status: 'active' | 'inactive';
  billingAddress?: string;
  siteAddress?: string;
  notes?: string;
  sourceLeadId?: unknown;
}

export interface CustomerStats {
  activeProjectCount: number;
  billedPaise: number;
  paidPaise: number;
}

export interface ProjectSummaryRecord {
  _id: unknown;
  projectCode: string;
  name: string;
  status: string;
  progressPercentage: number;
  contractValuePaise: number;
}

const EMPTY_STATS: CustomerStats = { activeProjectCount: 0, billedPaise: 0, paidPaise: 0 };

export function toCustomerListItem(customer: CustomerRecord, stats: CustomerStats = EMPTY_STATS) {
  return {
    id: String(customer._id),
    customerCode: customer.customerCode,
    name: customer.name,
    contactName: customer.contactName,
    phone: customer.phone,
    email: customer.email,
    city: customer.city,
    stateCode: customer.stateCode,
    gstin: customer.gstin,
    ...stats,
    status: customer.status,
  };
}

export function toProjectSummary(project: ProjectSummaryRecord) {
  return {
    id: String(project._id),
    projectCode: project.projectCode,
    name: project.name,
    status: project.status,
    progressPercentage: project.progressPercentage,
    contractValuePaise: project.contractValuePaise ?? 0,
  };
}

export function toCustomerDetail(
  customer: CustomerRecord,
  stats: CustomerStats,
  projects: ProjectSummaryRecord[],
) {
  return {
    ...toCustomerListItem(customer, stats),
    billingAddress: customer.billingAddress,
    siteAddress: customer.siteAddress,
    notes: customer.notes,
    sourceLeadId: customer.sourceLeadId ? String(customer.sourceLeadId) : undefined,
    projects: projects.map(toProjectSummary),
    documents: [] as never[], // deferred: document storage is not in the prototype
  };
}
