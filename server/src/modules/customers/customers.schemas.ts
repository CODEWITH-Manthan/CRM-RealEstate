import { z } from 'zod';
import { listQuerySchema } from '../../utils/listQuery';
import { normalizePhone } from '../../utils/phone';
import { GSTIN_PATTERN } from '../leads/leads.schemas';

export const customerListQuery = listQuerySchema(['createdAt', 'updatedAt', 'name', 'customerCode'] as const, {
  status: z.enum(['active', 'inactive']).optional(),
});

const text = (max: number) => z.string().trim().min(1).max(max);

const customerFields = {
  name: text(160),
  contactName: text(120).optional(),
  phone: z
    .string()
    .trim()
    .max(20)
    .refine((value) => normalizePhone(value) !== null, 'must contain at least 10 digits'),
  email: z.email().max(160).optional(),
  billingAddress: z.string().trim().max(500).optional(),
  siteAddress: z.string().trim().max(500).optional(),
  city: text(80).optional(),
  stateCode: z.string().regex(/^\d{2}$/, 'must be a 2-digit GST state code'),
  gstin: z.string().trim().toUpperCase().regex(GSTIN_PATTERN, 'must be a 15-character GSTIN').optional(),
  notes: z.string().trim().max(4000).optional(),
};

const gstinMatchesState = (body: { gstin?: string; stateCode?: string }) =>
  !body.gstin || !body.stateCode || body.gstin.slice(0, 2) === body.stateCode;
const gstinIssue = { message: 'GSTIN must start with the state code', path: ['gstin'] };

export const createCustomerBody = z.strictObject(customerFields).refine(gstinMatchesState, gstinIssue);
export type CreateCustomerBody = z.infer<typeof createCustomerBody>;

/** PAN, code, owner and source lead are not editable here. */
export const updateCustomerBody = z
  .strictObject({
    name: customerFields.name.optional(),
    contactName: customerFields.contactName,
    phone: customerFields.phone.optional(),
    email: customerFields.email,
    billingAddress: customerFields.billingAddress,
    siteAddress: customerFields.siteAddress,
    city: customerFields.city,
    stateCode: customerFields.stateCode.optional(),
    gstin: customerFields.gstin,
    notes: customerFields.notes,
    status: z.enum(['active', 'inactive']).optional(),
  })
  .refine((body) => Object.keys(body).length > 0, 'Provide at least one field to update')
  .refine(gstinMatchesState, gstinIssue);
export type UpdateCustomerBody = z.infer<typeof updateCustomerBody>;
