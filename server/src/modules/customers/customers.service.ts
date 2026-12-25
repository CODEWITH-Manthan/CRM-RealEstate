import type { ClientSession, Types } from 'mongoose';
import { buildScopeFilter, type AuthenticatedUser } from '../../middleware/auth';
import { Customer, Invoice, Project } from '../../models';
import { AppError } from '../../utils/AppError';
import { writeAudit, type AuditContext } from '../../utils/audit';
import { ERROR_CODES } from '../../utils/constants';
import { paginate, type ListQuery } from '../../utils/listQuery';
import { CUSTOMER_NUMBERING, allocateNumber } from '../../utils/numbering';
import { withTransaction } from '../../utils/transaction';
import {
  toCustomerDetail,
  toCustomerListItem,
  type CustomerRecord,
  type CustomerStats,
  type ProjectSummaryRecord,
} from './customers.dto';
import type { CreateCustomerBody, UpdateCustomerBody } from './customers.schemas';

/** Projects that still count as "active" for a customer. */
const OPEN_PROJECT_STATUSES = ['planned', 'active', 'on_hold'];

/** OWN users see customers they own; DEPARTMENT users see their department's (step B fix). */
export function customerScope(user: AuthenticatedUser) {
  return buildScopeFilter(user, { ownerField: 'ownerId', departmentField: 'departmentId' });
}

const asCustomer = (doc: unknown) => doc as CustomerRecord;

/**
 * Per-customer totals for a page of customers, in two grouped queries (no per-row lookups).
 * Billed = grand total of issued, uncancelled invoices; paid = amount applied to those invoices.
 */
async function statsFor(ids: Types.ObjectId[]): Promise<Map<string, CustomerStats>> {
  const stats = new Map<string, CustomerStats>();
  if (ids.length === 0) return stats;
  const [projects, invoices] = await Promise.all([
    Project.aggregate<{ _id: Types.ObjectId; count: number }>([
      { $match: { customerId: { $in: ids }, status: { $in: OPEN_PROJECT_STATUSES } } },
      { $group: { _id: '$customerId', count: { $sum: 1 } } },
    ]),
    Invoice.aggregate<{ _id: Types.ObjectId; billed: number; paid: number }>([
      { $match: { customerId: { $in: ids }, postingStatus: 'posted' } },
      { $group: { _id: '$customerId', billed: { $sum: '$grandTotalPaise' }, paid: { $sum: '$amountPaidPaise' } } },
    ]),
  ]);
  for (const id of ids) stats.set(String(id), { activeProjectCount: 0, billedPaise: 0, paidPaise: 0 });
  for (const p of projects) stats.get(String(p._id))!.activeProjectCount = p.count;
  for (const i of invoices) Object.assign(stats.get(String(i._id))!, { billedPaise: i.billed, paidPaise: i.paid });
  return stats;
}

export async function listCustomers(user: AuthenticatedUser, query: ListQuery & { status?: 'active' | 'inactive' }) {
  const filters = query.status ? [{ status: query.status }] : [];
  const { items, meta } = await paginate(Customer, { $and: [customerScope(user), ...filters] }, query, {
    searchFields: ['name', 'customerCode', 'phone', 'email', 'contactName'],
  });
  const customers = items.map(asCustomer);
  const stats = await statsFor(customers.map((c) => c._id as Types.ObjectId));
  return { items: customers.map((c) => toCustomerListItem(c, stats.get(String(c._id)))), meta };
}

/** Out-of-scope records are reported as missing (step B rule 4). */
async function findCustomerInScope(user: AuthenticatedUser, id: string) {
  const customer = await Customer.findOne({ $and: [{ _id: id }, customerScope(user)] }).lean();
  if (!customer) throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Customer not found.');
  return asCustomer(customer);
}

async function projectsOf(customerId: Types.ObjectId): Promise<ProjectSummaryRecord[]> {
  const projects = await Project.find({ customerId })
    .select('projectCode name status progressPercentage contractValuePaise')
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
  return projects as unknown as ProjectSummaryRecord[];
}

async function detailOf(customer: CustomerRecord) {
  const [stats, projects] = await Promise.all([
    statsFor([customer._id as Types.ObjectId]),
    projectsOf(customer._id as Types.ObjectId),
  ]);
  return toCustomerDetail(customer, stats.get(String(customer._id))!, projects);
}

export async function getCustomerDetail(user: AuthenticatedUser, id: string) {
  return detailOf(await findCustomerInScope(user, id));
}

/** Detail without a scope check, for a customer the caller has just created through a lead. */
export async function customerDetailById(id: unknown) {
  const customer = await Customer.findById(id).lean();
  if (!customer) throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Customer not found.');
  return detailOf(asCustomer(customer));
}

export async function listCustomerProjects(user: AuthenticatedUser, id: string) {
  const customer = await findCustomerInScope(user, id);
  return (await projectsOf(customer._id as Types.ObjectId)).map((p) => ({
    id: String(p._id),
    projectCode: p.projectCode,
    name: p.name,
    status: p.status,
    progressPercentage: p.progressPercentage,
    contractValuePaise: p.contractValuePaise ?? 0,
  }));
}

export interface NewCustomerInput extends CreateCustomerBody {
  ownerId: string;
  departmentId?: string;
  sourceLeadId?: Types.ObjectId;
}

/** Create a customer inside the caller's transaction: allocates CUS-#### and writes the audit entry. */
export async function createCustomerRecord(
  input: NewCustomerInput,
  ctx: AuditContext,
  session: ClientSession,
): Promise<{ _id: Types.ObjectId; customerCode: string }> {
  const customerCode = await allocateNumber(CUSTOMER_NUMBERING, session);
  const [customer] = await Customer.create(
    [{ ...input, customerCode, status: 'active', createdBy: ctx.actorId, updatedBy: ctx.actorId }],
    { session },
  );
  await writeAudit(
    ctx,
    {
      action: 'CUSTOMER_CREATED',
      module: 'customers',
      entityType: 'Customer',
      entityId: String(customer._id),
      after: { customerCode, name: input.name, stateCode: input.stateCode, sourceLeadId: input.sourceLeadId },
    },
    session,
  );
  return { _id: customer._id, customerCode };
}

export async function createCustomer(actor: AuthenticatedUser, body: CreateCustomerBody, ctx: AuditContext) {
  const created = await withTransaction((session) =>
    createCustomerRecord({ ...body, ownerId: actor.id, departmentId: actor.departmentId }, ctx, session),
  );
  return customerDetailById(created._id);
}

export async function updateCustomer(
  actor: AuthenticatedUser,
  id: string,
  body: UpdateCustomerBody,
  ctx: AuditContext,
) {
  const before = await findCustomerInScope(actor, id);
  // A GSTIN must match the state code it will be stored with, including one already on file.
  const stateCode = body.stateCode ?? before.stateCode;
  const gstin = body.gstin ?? before.gstin;
  if (gstin && gstin.slice(0, 2) !== stateCode) {
    throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Validation failed', [
      { field: 'gstin', message: 'GSTIN must start with the state code' },
    ]);
  }
  await withTransaction(async (session) => {
    await Customer.updateOne({ _id: id }, { $set: { ...body, updatedBy: actor.id } }, { session, runValidators: true });
    const previous = Object.fromEntries(
      Object.keys(body).map((key) => [key, (before as unknown as Record<string, unknown>)[key]]),
    );
    await writeAudit(
      ctx,
      { action: 'CUSTOMER_UPDATED', module: 'customers', entityType: 'Customer', entityId: id, before: previous, after: body },
      session,
    );
  });
  return getCustomerDetail(actor, id);
}
