import { z } from 'zod';
import { FOLLOW_UP_TYPES, LEAD_SOURCES, LEAD_STAGES, MANUAL_LEAD_STAGES } from '../../utils/constants';
import { listQuerySchema, objectId } from '../../utils/listQuery';
import { normalizePhone } from '../../utils/phone';

const isoDateTime = z.iso.datetime({ offset: true }).transform((value) => new Date(value));
const text = (max: number) => z.string().trim().min(1).max(max);
const phone = z
  .string()
  .trim()
  .max(20)
  .refine((value) => normalizePhone(value) !== null, 'must contain at least 10 digits');
const paise = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER);
const tags = z.array(text(40)).max(20);

// ---------- leads

export const leadListQuery = listQuerySchema(
  ['createdAt', 'updatedAt', 'name', 'stage', 'nextFollowUpAt'] as const,
  {
    stage: z.enum(LEAD_STAGES).optional(),
    source: z.enum(LEAD_SOURCES).optional(),
    ownerId: objectId.optional(),
    followUpFrom: z.coerce.date().optional(),
    followUpTo: z.coerce.date().optional(),
  },
);
export type LeadListQuery = z.infer<typeof leadListQuery>;

const leadFields = {
  name: text(120),
  phone,
  email: z.email().max(160).optional(),
  city: text(80).optional(),
  budgetPaise: paise.optional(),
  propertyType: text(80).optional(),
  constructionType: text(40).optional(),
  plotSize: text(60).optional(),
  timeline: text(80).optional(),
  source: z.enum(LEAD_SOURCES),
  campaign: text(120).optional(),
  notes: z.string().trim().max(4000).optional(),
  tags: tags.optional(),
  consent: z.strictObject({ whatsappOptIn: z.boolean(), source: text(80).optional() }).optional(),
};

export const createLeadBody = z.strictObject({
  ...leadFields,
  // Honoured only when the caller has leads.approve; otherwise the caller owns the lead.
  ownerId: objectId.optional(),
});
export type CreateLeadBody = z.infer<typeof createLeadBody>;

/** Contact and requirement fields only: stage, owner and code have their own routes. */
export const updateLeadBody = z
  .strictObject({
    name: leadFields.name.optional(),
    phone: phone.optional(),
    email: leadFields.email,
    city: leadFields.city,
    budgetPaise: leadFields.budgetPaise,
    propertyType: leadFields.propertyType,
    constructionType: leadFields.constructionType,
    plotSize: leadFields.plotSize,
    timeline: leadFields.timeline,
    source: leadFields.source.optional(),
    campaign: leadFields.campaign,
    notes: leadFields.notes,
    tags: leadFields.tags,
    consent: leadFields.consent,
  })
  .refine((body) => Object.keys(body).length > 0, 'Provide at least one field to update');
export type UpdateLeadBody = z.infer<typeof updateLeadBody>;

export const changeStageBody = z
  .strictObject({
    stage: z.enum(LEAD_STAGES),
    lostReason: text(500).optional(),
    note: text(1000).optional(),
  })
  .refine((body) => body.stage !== 'lost' || Boolean(body.lostReason), {
    message: 'lostReason is required when stage is lost',
    path: ['lostReason'],
  });
export type ChangeStageBody = z.infer<typeof changeStageBody>;
export { MANUAL_LEAD_STAGES };

export const assignLeadBody = z.strictObject({ ownerId: objectId, note: text(1000).optional() });
export type AssignLeadBody = z.infer<typeof assignLeadBody>;

export const activityListQuery = listQuerySchema(['createdAt'] as const);

/** stage_change and assignment are system-only activity types. */
export const createActivityBody = z.strictObject({
  type: z.enum(['call', 'note', 'whatsapp', 'email']),
  title: text(200),
  description: z.string().trim().max(4000).optional(),
  outcome: text(500).optional(),
});
export type CreateActivityBody = z.infer<typeof createActivityBody>;

// ---------- follow-ups (API_CONTRACT §5)

export const createFollowUpBody = z.strictObject({
  type: z.enum(FOLLOW_UP_TYPES),
  dueAt: isoDateTime,
  note: text(1000).optional(),
  assignedTo: objectId.optional(),
});
export type CreateFollowUpBody = z.infer<typeof createFollowUpBody>;

export const createSiteVisitBody = createFollowUpBody.omit({ type: true });

export const FOLLOW_UP_STATUSES = ['overdue', 'due_today', 'scheduled', 'completed'] as const;
export type FollowUpStatus = (typeof FOLLOW_UP_STATUSES)[number];

export const followUpListQuery = listQuerySchema(['dueAt', 'createdAt'] as const, {
  ownerId: objectId.optional(),
  status: z.enum(FOLLOW_UP_STATUSES).optional(),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});
export type FollowUpListQuery = z.infer<typeof followUpListQuery>;

export const completeFollowUpBody = z.strictObject({ outcome: text(500).optional() });
export type CompleteFollowUpBody = z.infer<typeof completeFollowUpBody>;

// ---------- convert (API_CONTRACT §4)

export const GSTIN_PATTERN = /^\d{2}[A-Z0-9]{13}$/;

export const convertLeadBody = z
  .strictObject({
    billingAddress: z.string().trim().max(500).optional(),
    siteAddress: z.string().trim().max(500).optional(),
    city: text(80).optional(),
    stateCode: z.string().regex(/^\d{2}$/, 'must be a 2-digit GST state code'),
    gstin: z.string().trim().toUpperCase().regex(GSTIN_PATTERN, 'must be a 15-character GSTIN').optional(),
    contactName: text(120).optional(),
  })
  .refine((body) => !body.gstin || body.gstin.slice(0, 2) === body.stateCode, {
    message: 'GSTIN must start with the state code',
    path: ['gstin'],
  });
export type ConvertLeadBody = z.infer<typeof convertLeadBody>;
