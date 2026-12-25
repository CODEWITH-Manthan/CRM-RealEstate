import type { ClientSession, Types } from 'mongoose';
import { buildScopeFilter, hasModulePermission, type AuthenticatedUser } from '../../middleware/auth';
import { Lead, LeadActivity, Quotation } from '../../models';
import { AppError } from '../../utils/AppError';
import { writeAudit, type AuditContext } from '../../utils/audit';
import { ERROR_CODES } from '../../utils/constants';
import { paginate, type ListQuery } from '../../utils/listQuery';
import { LEAD_NUMBERING, allocateNumber } from '../../utils/numbering';
import { normalizePhone } from '../../utils/phone';
import { isDuplicateKeyError, withTransaction } from '../../utils/transaction';
import { createCustomerRecord, customerDetailById } from '../customers/customers.service';
import { resolveAssignee, userRefs } from '../users/userLookup';
import { toActivity, toLeadDetail, toLeadListItem, type ActivityRecord, type LeadRecord } from './leads.dto';
import type {
  AssignLeadBody,
  ChangeStageBody,
  ConvertLeadBody,
  CreateActivityBody,
  CreateLeadBody,
  LeadListQuery,
  UpdateLeadBody,
} from './leads.schemas';

type StoredLead = Omit<LeadRecord, '_id' | 'ownerId' | 'customerId'> & {
  _id: Types.ObjectId;
  phoneNormalized: string;
  departmentId?: Types.ObjectId;
  ownerId?: Types.ObjectId;
  customerId?: Types.ObjectId;
};

/** Sales executives see their own leads; managers see their department (data scope). */
export function leadScope(user: AuthenticatedUser) {
  return buildScopeFilter(user, { ownerField: 'ownerId', departmentField: 'departmentId' });
}

const asLead = (doc: unknown) => doc as StoredLead;
const asActivity = (doc: unknown) => doc as ActivityRecord;

/** Out-of-scope leads are reported as missing (step B rule 4). */
export async function findLeadInScope(user: AuthenticatedUser, id: string, session?: ClientSession) {
  const lead = await Lead.findOne({ $and: [{ _id: id }, leadScope(user)] })
    .session(session ?? null)
    .lean();
  if (!lead) throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Lead not found.');
  return asLead(lead);
}

/** 409 with the existing lead code when another lead has this phone (API_CONTRACT §4). */
async function assertPhoneAvailable(phoneNormalized: string, exceptLeadId?: string): Promise<void> {
  const existing = await Lead.findOne({
    phoneNormalized,
    ...(exceptLeadId ? { _id: { $ne: exceptLeadId } } : {}),
  })
    .select('leadCode')
    .lean();
  if (existing) {
    throw new AppError(409, ERROR_CODES.CONFLICT, 'A lead with this phone number already exists.', [
      { field: 'phone', message: `Duplicate of ${existing.leadCode}` },
    ]);
  }
}

async function detailOf(lead: StoredLead) {
  const [quotationIds, activities] = await Promise.all([
    Quotation.find({ leadId: lead._id }).distinct('_id'),
    LeadActivity.find({ leadId: lead._id }).sort({ createdAt: -1 }).limit(20).lean(),
  ]);
  const recentActivities = activities.map(asActivity);
  const users = await userRefs([lead.ownerId, ...recentActivities.flatMap((a) => [a.createdBy, a.assignedTo])]);
  return toLeadDetail(lead, users, { quotationIds: quotationIds.map(String), recentActivities });
}

export async function getLeadDetail(user: AuthenticatedUser, id: string) {
  return detailOf(await findLeadInScope(user, id));
}

export async function listLeads(user: AuthenticatedUser, query: LeadListQuery) {
  const filters: Record<string, unknown>[] = [];
  if (query.stage) filters.push({ stage: query.stage });
  if (query.source) filters.push({ source: query.source });
  if (query.ownerId) filters.push({ ownerId: query.ownerId });
  if (query.followUpFrom || query.followUpTo) {
    filters.push({
      nextFollowUpAt: {
        ...(query.followUpFrom ? { $gte: query.followUpFrom } : {}),
        ...(query.followUpTo ? { $lte: query.followUpTo } : {}),
      },
    });
  }
  const { items, meta } = await paginate(Lead, { $and: [leadScope(user), ...filters] }, query as ListQuery, {
    searchFields: ['name', 'leadCode', 'phone', 'phoneNormalized', 'email'],
  });
  const leads = items.map(asLead);
  const users = await userRefs(leads.map((l) => l.ownerId));
  return { items: leads.map((l) => toLeadListItem(l, users)), meta };
}

export async function createLead(actor: AuthenticatedUser, body: CreateLeadBody, ctx: AuditContext) {
  const phoneNormalized = normalizePhone(body.phone)!;
  await assertPhoneAvailable(phoneNormalized);

  // ownerId is honoured only for callers who may assign leads (leads.approve).
  let owner: { id: string; departmentId?: string } = { id: actor.id, departmentId: actor.departmentId };
  if (body.ownerId && body.ownerId !== actor.id && hasModulePermission(actor, 'leads', 'approve')) {
    owner = await resolveAssignee(actor, body.ownerId, 'leads', ['create', 'edit']);
  }

  const { ownerId: _requestedOwner, consent, ...fields } = body;
  try {
    const leadId = await withTransaction(async (session) => {
      const leadCode = await allocateNumber(LEAD_NUMBERING, session);
      const [lead] = await Lead.create(
        [
          {
            ...fields,
            leadCode,
            phoneNormalized,
            ownerId: owner.id,
            departmentId: owner.departmentId,
            consent: consent ? { ...consent, recordedAt: new Date() } : { whatsappOptIn: false },
            createdBy: actor.id,
            updatedBy: actor.id,
          },
        ],
        { session },
      );
      await writeAudit(
        ctx,
        {
          action: 'LEAD_CREATED',
          module: 'leads',
          entityType: 'Lead',
          entityId: String(lead._id),
          after: { leadCode, name: fields.name, source: fields.source, ownerId: owner.id },
        },
        session,
      );
      return String(lead._id);
    });
    return detailOf(asLead(await Lead.findById(leadId).lean()));
  } catch (err) {
    // Lost a race with a concurrent request for the same phone: report it like the pre-check does.
    if (isDuplicateKeyError(err, 'phoneNormalized')) await assertPhoneAvailable(phoneNormalized);
    throw err;
  }
}

export async function updateLead(actor: AuthenticatedUser, id: string, body: UpdateLeadBody, ctx: AuditContext) {
  const before = await findLeadInScope(actor, id);
  const { consent, ...fields } = body;
  const set: Record<string, unknown> = { ...fields, updatedBy: actor.id };

  if (body.phone) {
    const phoneNormalized = normalizePhone(body.phone)!;
    if (phoneNormalized !== before.phoneNormalized) {
      await assertPhoneAvailable(phoneNormalized, id);
      set.phoneNormalized = phoneNormalized;
    }
  }
  if (consent) set.consent = { ...consent, recordedAt: new Date() };

  try {
    await withTransaction(async (session) => {
      await Lead.updateOne({ _id: id }, { $set: set }, { session, runValidators: true });
      const previous = Object.fromEntries(
        Object.keys(body).map((key) => [key, (before as unknown as Record<string, unknown>)[key]]),
      );
      await writeAudit(
        ctx,
        { action: 'LEAD_UPDATED', module: 'leads', entityType: 'Lead', entityId: id, before: previous, after: body },
        session,
      );
    });
  } catch (err) {
    if (isDuplicateKeyError(err, 'phoneNormalized')) await assertPhoneAvailable(set.phoneNormalized as string, id);
    throw err;
  }
  return getLeadDetail(actor, id);
}

export async function changeLeadStage(actor: AuthenticatedUser, id: string, body: ChangeStageBody, ctx: AuditContext) {
  // Step B rule 1: only accepting a quotation books a lead.
  if (body.stage === 'booked') {
    throw new AppError(409, ERROR_CODES.CONFLICT, 'A lead is booked automatically when its quotation is accepted.');
  }
  const lead = await findLeadInScope(actor, id);
  if (lead.stage === body.stage) return detailOf(lead);

  await withTransaction(async (session) => {
    const update =
      body.stage === 'lost'
        ? { $set: { stage: body.stage, lostReason: body.lostReason, updatedBy: actor.id } }
        : { $set: { stage: body.stage, updatedBy: actor.id }, $unset: { lostReason: 1 } };
    // Guard on the stage we read, so two people changing it at once cannot overwrite each other.
    const result = await Lead.updateOne({ _id: id, stage: lead.stage }, update, { session });
    if (result.matchedCount === 0) {
      throw new AppError(409, ERROR_CODES.CONFLICT, 'The lead changed while you were editing it. Reload and try again.');
    }
    await LeadActivity.create(
      [
        {
          leadId: id,
          type: 'stage_change',
          title: `Stage changed: ${lead.stage} → ${body.stage}`,
          description: body.note,
          createdBy: actor.id,
          metadata: { from: lead.stage, to: body.stage, lostReason: body.lostReason },
        },
      ],
      { session },
    );
    await writeAudit(
      ctx,
      {
        action: 'LEAD_STAGE_CHANGED',
        module: 'leads',
        entityType: 'Lead',
        entityId: id,
        before: { stage: lead.stage },
        after: { stage: body.stage, lostReason: body.lostReason },
        reason: body.note,
      },
      session,
    );
  });
  return getLeadDetail(actor, id);
}

export async function assignLead(actor: AuthenticatedUser, id: string, body: AssignLeadBody, ctx: AuditContext) {
  const lead = await findLeadInScope(actor, id);
  const target = await resolveAssignee(actor, body.ownerId, 'leads', ['create', 'edit']);
  if (String(lead.ownerId ?? '') === target.id) return detailOf(lead);

  const names = await userRefs([lead.ownerId, target.id]);
  await withTransaction(async (session) => {
    await Lead.updateOne(
      { _id: id },
      { $set: { ownerId: target.id, departmentId: target.departmentId, updatedBy: actor.id } },
      { session },
    );
    await LeadActivity.create(
      [
        {
          leadId: id,
          type: 'assignment',
          title: `Assigned to ${names.get(target.id)?.name ?? 'user'}`,
          description: body.note,
          assignedTo: target.id,
          createdBy: actor.id,
          metadata: { from: lead.ownerId ? String(lead.ownerId) : null, to: target.id },
        },
      ],
      { session },
    );
    await writeAudit(
      ctx,
      {
        action: 'LEAD_ASSIGNED',
        module: 'leads',
        entityType: 'Lead',
        entityId: id,
        before: { ownerId: lead.ownerId ? String(lead.ownerId) : null },
        after: { ownerId: target.id },
        reason: body.note,
      },
      session,
    );
  });
  return getLeadDetail(actor, id);
}

export async function listLeadActivities(user: AuthenticatedUser, id: string, query: ListQuery) {
  const lead = await findLeadInScope(user, id);
  const { items, meta } = await paginate(LeadActivity, { leadId: lead._id }, query);
  const activities = items.map(asActivity);
  const users = await userRefs(activities.flatMap((a) => [a.createdBy, a.assignedTo]));
  return { items: activities.map((a) => toActivity(a, users)), meta };
}

/** Contact types that update "last contacted". */
const CONTACT_TYPES = new Set(['call', 'whatsapp', 'email']);

export async function addLeadActivity(actor: AuthenticatedUser, id: string, body: CreateActivityBody) {
  const lead = await findLeadInScope(actor, id);
  const activity = await withTransaction(async (session) => {
    const [created] = await LeadActivity.create([{ ...body, leadId: lead._id, createdBy: actor.id }], { session });
    if (CONTACT_TYPES.has(body.type)) {
      await Lead.updateOne({ _id: lead._id }, { $set: { lastContactedAt: new Date() } }, { session });
    }
    return created.toObject();
  });
  const users = await userRefs([actor.id]);
  return toActivity(asActivity(activity), users);
}

/**
 * Convert a lead into a customer (API_CONTRACT §4). Idempotent: an already converted lead returns
 * its existing customer with `created: false`. The lead stays in the pipeline.
 */
export async function convertLead(actor: AuthenticatedUser, id: string, body: ConvertLeadBody, ctx: AuditContext) {
  const lead = await findLeadInScope(actor, id);
  if (lead.customerId) {
    return { created: false, lead: await detailOf(lead), customer: await customerDetailById(lead.customerId) };
  }

  try {
    await withTransaction(async (session) => {
      const customer = await createCustomerRecord(
        {
          name: lead.name,
          contactName: body.contactName ?? lead.name,
          phone: lead.phone,
          email: lead.email,
          city: body.city ?? lead.city,
          stateCode: body.stateCode,
          gstin: body.gstin,
          billingAddress: body.billingAddress,
          siteAddress: body.siteAddress,
          sourceLeadId: lead._id,
          ownerId: lead.ownerId ? String(lead.ownerId) : actor.id,
          departmentId: lead.departmentId ? String(lead.departmentId) : actor.departmentId,
        },
        ctx,
        session,
      );
      await Lead.updateOne(
        { _id: lead._id },
        { $set: { customerId: customer._id, convertedAt: new Date(), updatedBy: actor.id } },
        { session },
      );
      await writeAudit(
        ctx,
        {
          action: 'LEAD_CONVERTED',
          module: 'leads',
          entityType: 'Lead',
          entityId: id,
          after: { customerId: String(customer._id), customerCode: customer.customerCode },
        },
        session,
      );
    });
  } catch (err) {
    // A concurrent convert won (unique sourceLeadId): fall through and return its customer.
    if (!isDuplicateKeyError(err, 'sourceLeadId')) throw err;
  }

  const converted = await findLeadInScope(actor, id);
  return { created: true, lead: await detailOf(converted), customer: await customerDetailById(converted.customerId) };
}
