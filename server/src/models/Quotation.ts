import mongoose, { Schema, type Document, type Types } from 'mongoose';
import {
  APPROVAL_STATUSES,
  CURRENCY,
  QUOTATION_STATUSES,
  type ApprovalStatus,
  type QuotationStatus,
} from '../utils/constants';

export interface IQuotation extends Document {
  quotationNumber: string;
  revisionNumber: number;
  rootQuotationId?: Types.ObjectId;
  leadId?: Types.ObjectId;
  customerId?: Types.ObjectId;
  projectId?: Types.ObjectId;
  constructionType?: string;
  lineItems: Array<{
    description: string;
    itemType: 'material' | 'labour' | 'service';
    milliQty: number;
    unit: string;
    ratePaise: number;
    discountPaise: number;
    taxBasisPoints: number;
    lineTotalPaise: number;
    internalCostPaise?: number;
  }>;
  totals: {
    subtotalPaise: number;
    discountTotalPaise: number;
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
  createdBy?: Types.ObjectId;
  approvedBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
}

const quotationSchema = new Schema<IQuotation>(
  {
    quotationNumber: { type: String, required: true, trim: true },
    revisionNumber: { type: Number, required: true, default: 1, min: 1 },
    rootQuotationId: { type: Schema.Types.ObjectId, ref: 'Quotation' },
    leadId: { type: Schema.Types.ObjectId, ref: 'Lead' },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer' },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project' },
    constructionType: { type: String, trim: true },
    lineItems: [
      {
        description: { type: String, required: true },
        itemType: { type: String, enum: ['material', 'labour', 'service'], default: 'material' },
        milliQty: { type: Number, required: true, validate: Number.isInteger, min: 0 },
        unit: { type: String, required: true },
        ratePaise: { type: Number, required: true, validate: Number.isInteger, min: 0 },
        discountPaise: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
        taxBasisPoints: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
        lineTotalPaise: { type: Number, required: true, validate: Number.isInteger, min: 0 },
        internalCostPaise: { type: Number, validate: Number.isInteger, min: 0, select: false },
      },
    ],
    totals: {
      subtotalPaise: { type: Number, required: true, validate: Number.isInteger, default: 0 },
      discountTotalPaise: { type: Number, required: true, validate: Number.isInteger, default: 0 },
      taxTotalPaise: { type: Number, required: true, validate: Number.isInteger, default: 0 },
      contingencyPaise: { type: Number, required: true, validate: Number.isInteger, default: 0 },
      grandTotalPaise: { type: Number, required: true, validate: Number.isInteger, default: 0 },
      currency: { type: String, default: CURRENCY },
    },
    internalCostTotalPaise: { type: Number, validate: Number.isInteger, select: false },
    internalMarginPaise: { type: Number, validate: Number.isInteger, select: false },
    paymentSchedule: [
      {
        milestoneName: { type: String, required: true },
        percentageBps: { type: Number, required: true, validate: Number.isInteger },
        amountPaise: { type: Number, required: true, validate: Number.isInteger },
        sequence: { type: Number, required: true },
      },
    ],
    validUntil: { type: Date },
    terms: { type: String },
    status: { type: String, enum: QUOTATION_STATUSES, default: 'draft' },
    approvalStatus: { type: String, enum: APPROVAL_STATUSES, default: 'not_required' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, collection: 'quotations' },
);

quotationSchema.index({ quotationNumber: 1, revisionNumber: 1 }, { unique: true });
quotationSchema.index({ customerId: 1, createdAt: -1 });
quotationSchema.index({ status: 1, validUntil: 1 });

export const Quotation = mongoose.model<IQuotation>('Quotation', quotationSchema);
