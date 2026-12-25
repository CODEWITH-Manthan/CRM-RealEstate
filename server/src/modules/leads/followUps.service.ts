import type { ClientSession, Types } from 'mongoose';
import { hasModulePermission, type AuthenticatedUser } from '../../middleware/auth';
import { Lead, LeadActivity } from '../../models';
import { AppError } from '../../utils/AppError';
import { DATA_SCOPES, ERROR_CODES, ROLE_TIERS, type FollowUpType } from '../../utils/constants';
import { paginate, type ListQuery } from '../../utils/listQuery';
import { startOfNextIstDay } from '../../utils/time';
import { withTransaction } from '../../utils/transaction';
import { resolveAssignee, userRefs } from '../users/userLookup';
import { toFollowUp, type ActivityRecord } from './leads.dto';
import type { CompleteFollowUpBody, CreateFollowUpBody, FollowUpListQuery } from './leads.schemas';
import { findLeadInScope, leadScope } from './leads.service';

const FOLLOW_UP_TITLES: Record<FollowUpType, string> = {
  follow_up_call: 'Follow-up call',
  site_visit: 'Site visit',
  whatsapp_template: 'WhatsApp follow-up',
};

const asActivity = (doc: unknown) => doc as ActivityRecord & { leadId: Types.ObjectId };

/** Keep `lead.nextFollowUpAt` = the earliest open follow-up, or unset when none is open. */
async function recomputeNextFollowUp(leadId: Types.ObjectId, session: ClientSession): Promise<void> {
  const next = await LeadActivity.findOne({
    leadId,
    followUpType: { $exists: true },
    completedAt: { $exists: false },
  })
    .sort({ dueAt: 1 })
    .select('dueAt')
    .session(session)
    .lean();
  const update = next?.dueAt ? { $set: { nextFollowUpAt: next.dueAt } } : { $unset: { nextFollowUpAt: 1 } };
  await Lead.updateOne({ _id: leadId }, update, { session });
}

async function present(activities: Array<ActivityRecord & { leadId: Types.ObjectId }>) {
  const leadIds = [...new Set(activities.map((a) => String(a.leadId)))];
  const [leads, users] = await Promise.all([
    Lead.find({ _id: { $in: leadIds } }).select('leadCode name').lean(),
    userRefs(activities.map((a) => a.assignedTo)),
  ]);
  const byId = new Map(leads.map((l) => [String(l._id), l]));
  const now = new Date();
  return activities.map((a) => toFollowUp(a, byId.get(String(a.leadId)), users, now));
}

/** Translate a derived status back into a query (same rules as `followUpStatus`). */
function statusFilter(status: FollowUpListQuery['status'], now: Date): Record<string, unknown> | null {
  const open = { completedAt: { $exists: false } };
  switch (status) {
    case 'completed':
      return { completedAt: { $exists: true } };
    case 'overdue':
      return { ...open, dueAt: { $lt: now } };
    case 'due_today':
      return { ...open, dueAt: { $gte: now, $lt: startOfNextIstDay(now) } };
    case 'scheduled':
      return { ...open, dueAt: { $gte: startOfNextIstDay(now) } };
    default:
      return null;
  }
}

/**
 * Calendar list (API_CONTRACT §5). Scope: OWN users see follow-ups assigned to them; others see
 * follow-ups on leads in their data scope, optionally narrowed to one owner.
 */
export async function listFollowUps(user: AuthenticatedUser, query: FollowUpListQuery) {
  const filters: Record<string, unknown>[] = [{ followUpType: { $exists: true } }];
  const seesAll = user.roleTier === ROLE_TIERS.SUPER_ADMIN || user.dataScope === DATA_SCOPES.ALL;

  if (user.dataScope === DATA_SCOPES.OWN && !seesAll) {
    filters.push({ assignedTo: user.id });
  } else {
    if (!seesAll) {
      // Prototype-sized: resolve the caller's leads first. Revisit with a denormalised field at scale.
      const leadIds = await Lead.find(leadScope(user)).distinct('_id');
      filters.push({ leadId: { $in: leadIds } });
    }
    if (query.ownerId) filters.push({ assignedTo: query.ownerId });
  }
  const byStatus = statusFilter(query.status, new Date());
  if (byStatus) filters.push(byStatus);

  const { items, meta } = await paginate(LeadActivity, { $and: filters }, query as ListQuery, { dateField: 'dueAt' });
  return { items: await present(items.map(asActivity)), meta };
}

export async function createFollowUp(
  actor: AuthenticatedUser,
  leadId: string,
  body: CreateFollowUpBody,
) {
  const lead = await findLeadInScope(actor, leadId);

  // Scheduling for someone else is an assignment, so it needs leads.approve (step B rule 2).
  let assignee = lead.ownerId ? String(lead.ownerId) : actor.id;
  if (body.assignedTo && body.assignedTo !== actor.id) {
    if (!hasModulePermission(actor, 'leads', 'approve')) {
      throw new AppError(403, ERROR_CODES.FORBIDDEN, 'Only managers can schedule follow-ups for someone else.');
    }
    assignee = (await resolveAssignee(actor, body.assignedTo, 'leads', ['create', 'edit'])).id;
  } else if (body.assignedTo) {
    assignee = actor.id;
  }

  const created = await withTransaction(async (session) => {
    const [activity] = await LeadActivity.create(
      [
        {
          leadId: lead._id,
          type: body.type === 'site_visit' ? 'site_visit' : 'follow_up',
          followUpType: body.type,
          title: FOLLOW_UP_TITLES[body.type],
          description: body.note,
          dueAt: body.dueAt,
          assignedTo: assignee,
          createdBy: actor.id,
        },
      ],
      { session },
    );
    await recomputeNextFollowUp(lead._id, session);
    return activity.toObject();
  });
  const [followUp] = await present([asActivity(created)]);
  return followUp;
}

export async function completeFollowUp(actor: AuthenticatedUser, id: string, body: CompleteFollowUpBody) {
  const activity = await LeadActivity.findOne({ _id: id, followUpType: { $exists: true } }).lean();
  if (!activity) throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Follow-up not found.');
  await findLeadInScope(actor, String(activity.leadId)); // 404 when the lead is outside scope
  if (activity.completedAt) throw new AppError(409, ERROR_CODES.CONFLICT, 'This follow-up is already completed.');

  await withTransaction(async (session) => {
    const now = new Date();
    const result = await LeadActivity.updateOne(
      { _id: id, completedAt: { $exists: false } },
      { $set: { completedAt: now, outcome: body.outcome } },
      { session },
    );
    if (result.matchedCount === 0) {
      throw new AppError(409, ERROR_CODES.CONFLICT, 'This follow-up is already completed.');
    }
    await recomputeNextFollowUp(activity.leadId, session);
    await Lead.updateOne({ _id: activity.leadId }, { $set: { lastContactedAt: now } }, { session });
  });
  const done = await LeadActivity.findById(id).lean();
  const [followUp] = await present([asActivity(done)]);
  return followUp;
}
