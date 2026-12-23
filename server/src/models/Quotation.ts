import mongoose, { Schema, type Document, type Types } from 'mongoose';
import {
  APPROVAL_STATUSES,
  CURRENCY,
  DEFAULT_GST_RATE_BPS,
  ITEM_TYPES,
  QUOTATION_STATUSES,
  SUPPLY_TYPES,
  type ApprovalStatus,
  type ItemType,
  type QuotationStatus,
  type SupplyType,
} from '../utils/constants';

export interface IQuotationLine {
  _id?: Types.ObjectId;
  section: string;
  itemId?: Types.ObjectId;
  description: string;
  itemType: ItemType;
  quantityMilli: number;
  unit: string;
  ratePaise: number;
  discountPaise: number;
  taxRateBps: number;
  taxablePaise: number;
  taxPaise: number;
  lineTotalPaise: number;
  isOptional: boolean;
  internalCostPaise?: number;
}

export interface IQuotation extends Document {
  quotationNumber: string;
  revisionNumber: number;
  rootQuotationId?: Types.ObjectId;
  isLatestRevision: boolean;
  title: string;
  leadId?: Types.ObjectId;
  customerId: Types.ObjectId;
  projectId?: Types.ObjectId;
  constructionType?: string;
  supplyType: SupplyType;
  lineItems: IQuotationLine[];
  totals: {
    subtotalPaise: number;
    discountTotalPaise: number;
    taxablePaise: number;
    cgstPaise: number;
    sgstPaise: number;
    igstPaise: number;
    taxTotalPaise: number;
    contingencyPaise: number;
    grandTotalPaise: number;
    currency: string;
  };
  internalCostTotalPaise?: number;
  internalMarginPaise?: number;
  paymentSchedule: Array<{ milestoneName: string; percentageBps: number; amountPaise: number; sequence: number }>;
  validUntil?: Date;
  terms?: string;
  status: QuotationStatus;
  approvalStatus: ApprovalStatus;
  sentAt?: Date;
  acceptedAt?: Date;
  rejectedAt?: Date;
  rejectionReason?: string;
  createdBy?: Types.ObjectId;
  approvedBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
}

const paise = { type: Number, required: true, validate: Number.isInteger, min: 0, default: 0 } as const;

const quotationSchema = new Schema<IQuotation>(
  {
    quotationNumber: { type: String, required: true, trim: true },
    revisionNumber: { type: Number, required: true, default: 1, min: 1 },
    rootQuotationId: { type: Schema.Types.ObjectId, ref: 'Quotation' },
    isLatestRevision: { type: Boolean, default: true },
    title: { type: String, required: true, trim: true },
    leadId: { type: Schema.Types.ObjectId, ref: 'Lead' },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project' },
    constructionType: { type: String, trim: true },
    supplyType: { type: String, enum: SUPPLY_TYPES, required: true },
    lineItems: [
      {
        section: { type: String, required: true, trim: true, default: 'general' },
        itemId: { type: Schema.Types.ObjectId, ref: 'Item' },
        description: { type: String, required: true },
        itemType: { type: String, enum: ITEM_TYPES, default: 'material' },
        quantityMilli: { type: Number, required: true, validate: Number.isInteger, min: 0 },
        unit: { type: String, required: true },
        ratePaise: { type: Number, required: true, validate: Number.isInteger, min: 0 },
        discountPaise: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
        // [PLACEHOLDER] defaults to 18% GST until accountant-approved tax codes exist.
        taxRateBps: { type: Number, default: DEFAULT_GST_RATE_BPS, validate: Number.isInteger, min: 0, max: 10000 },
        taxablePaise: paise,
        taxPaise: paise,
        lineTotalPaise: paise,
        // Optional lines are shown to the customer but left out of totals.
        isOptional: { type: Boolean, default: false },
        // Restricted: never in customer-facing DTOs/PDFs.
        internalCostPaise: { type: Number, validate: Number.isInteger, min: 0, select: false },
      },
    ],
    totals: {
      subtotalPaise: paise,
      discountTotalPaise: paise,
      taxablePaise: paise,
      cgstPaise: paise,
      sgstPaise: paise,
      igstPaise: paise,
      taxTotalPaise: paise,
      contingencyPaise: paise,
      grandTotalPaise: paise,
      currency: { type: String, default: CURRENCY },
    },
    internalCostTotalPaise: { type: Number, validate: Number.isInteger, select: false },
    internalMarginPaise: { type: Number, validate: Number.isInteger, select: false },
    paymentSchedule: [
      {
        milestoneName: { type: String, required: true },
        percentageBps: { type: Number, required: true, validate: Number.isInteger, min: 0, max: 10000 },
        amountPaise: { type: Number, required: true, validate: Number.isInteger, min: 0 },
        sequence: { type: Number, required: true },
      },
    ],
    validUntil: { type: Date },
    terms: { type: String },
    status: { type: String, enum: QUOTATION_STATUSES, default: 'draft' },
    approvalStatus: { type: String, enum: APPROVAL_STATUSES, default: 'not_required' },
    sentAt: { type: Date },
    acceptedAt: { type: Date },
    rejectedAt: { type: Date },
    rejectionReason: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, collection: 'quotations' },
);

quotationSchema.index({ quotationNumber: 1, revisionNumber: 1 }, { unique: true });
quotationSchema.index({ customerId: 1, createdAt: -1 });
// Lead detail: quotations for this lead.
quotationSchema.index({ leadId: 1, createdAt: -1 });
quotationSchema.index({ status: 1, validUntil: 1 });

export const Quotation = mongoose.model<IQuotation>('Quotation', quotationSchema);
