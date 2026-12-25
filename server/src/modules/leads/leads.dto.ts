import type { LeadSource, LeadStage } from '../../utils/constants';
import { startOfIstDay, startOfNextIstDay } from '../../utils/time';
import { refOf, type UserRef } from '../users/userLookup';
import type { FollowUpStatus } from './leads.schemas';

/** Fields read from a lean Lead document. */
export interface LeadRecord {
  _id: unknown;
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
  tags?: string[];
  ownerId?: unknown;
  nextFollowUpAt?: Date;
  lastContactedAt?: Date;
  customerId?: unknown;
  createdAt: Date;
  timeline?: string;
  notes?: string;
  lostReason?: string;
  consent?: { whatsappOptIn?: boolean; recordedAt?: Date; source?: string };
  projectId?: unknown;
}

export interface ActivityRecord {
  _id: unknown;
  leadId: unknown;
  type: string;
  followUpType?: string;
  title: string;
  description?: string;
  dueAt?: Date;
  completedAt?: Date;
  outcome?: string;
  assignedTo?: unknown;
  createdBy?: unknown;
  createdAt: Date;
}

const iso = (date?: Date) => (date ? date.toISOString() : undefined);
const idOf = (value: unknown) => (value ? String(value) : undefined);

export function toLeadListItem(lead: LeadRecord, users: Map<string, UserRef>) {
  return {
    id: String(lead._id),
    leadCode: lead.leadCode,
    name: lead.name,
    phone: lead.phone,
    email: lead.email,
    city: lead.city,
    propertyType: lead.propertyType,
    constructionType: lead.constructionType,
    plotSize: lead.plotSize,
    budgetPaise: lead.budgetPaise,
    source: lead.source,
    campaign: lead.campaign,
    stage: lead.stage,
    score: lead.score,
    tags: lead.tags ?? [],
    owner: refOf(users, lead.ownerId),
    nextFollowUpAt: iso(lead.nextFollowUpAt),
    lastContactedAt: iso(lead.lastContactedAt),
    customerId: idOf(lead.customerId),
    createdAt: lead.createdAt.toISOString(),
  };
}

export function toActivity(activity: ActivityRecord, users: Map<string, UserRef>) {
  return {
    id: String(activity._id),
    leadId: String(activity.leadId),
    type: activity.type,
    followUpType: activity.followUpType,
    title: activity.title,
    description: activity.description,
    dueAt: iso(activity.dueAt),
    completedAt: iso(activity.completedAt),
    outcome: activity.outcome,
    assignedTo: refOf(users, activity.assignedTo) ?? undefined,
    createdBy: refOf(users, activity.createdBy),
    createdAt: activity.createdAt.toISOString(),
  };
}

export function toLeadDetail(
  lead: LeadRecord,
  users: Map<string, UserRef>,
  extra: { quotationIds: string[]; recentActivities: ActivityRecord[] },
) {
  return {
    ...toLeadListItem(lead, users),
    timeline: lead.timeline,
    notes: lead.notes,
    lostReason: lead.lostReason,
    consent: {
      whatsappOptIn: Boolean(lead.consent?.whatsappOptIn),
      recordedAt: iso(lead.consent?.recordedAt),
      source: lead.consent?.source,
    },
    quotationIds: extra.quotationIds,
    projectId: idOf(lead.projectId),
    recentActivities: extra.recentActivities.map((a) => toActivity(a, users)),
  };
}

/** API_CONTRACT §5: follow-up status is derived on read, in IST. */
export function followUpStatus(activity: Pick<ActivityRecord, 'dueAt' | 'completedAt'>, now = new Date()): FollowUpStatus {
  if (activity.completedAt) return 'completed';
  const due = activity.dueAt ?? now;
  if (due < now) return 'overdue';
  return due < startOfNextIstDay(now) && due >= startOfIstDay(now) ? 'due_today' : 'scheduled';
}

export function toFollowUp(
  activity: ActivityRecord,
  lead: Pick<LeadRecord, 'leadCode' | 'name'> | undefined,
  users: Map<string, UserRef>,
  now = new Date(),
) {
  return {
    id: String(activity._id),
    leadId: String(activity.leadId),
    leadCode: lead?.leadCode ?? '',
    leadName: lead?.name ?? '',
    type: activity.followUpType,
    dueAt: iso(activity.dueAt),
    owner: refOf(users, activity.assignedTo),
    status: followUpStatus(activity, now),
    note: activity.description,
    source: 'activity' as const,
  };
}
