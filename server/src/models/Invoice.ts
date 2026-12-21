import mongoose, { Schema, type Document, type Types } from 'mongoose';
import {
  APPROVAL_STATUSES,
  CURRENCY,
  INVOICE_STATUSES,
  INVOICE_TYPES,
  POSTING_STATUSES,
  type ApprovalStatus,
  type InvoiceStatus,
  type InvoiceType,
  type PostingStatus,
} from '../utils/constants';

export interface IInvoice extends Document {
  invoiceNumber: string;
  invoiceType: InvoiceType;
  financialYear: string;
  customerId?: Types.ObjectId;
  vendorId?: Types.ObjectId;
  projectId?: Types.ObjectId;
  quotationId?: Types.ObjectId;
  issueDate: Date;
  dueDate: Date;
  placeOfSupply?: string;
  gstDetails: {
    gstin?: string;
    reverseCharge: boolean;
    cgstPaise: number;
    sgstPaise: number;
    igstPaise: number;
  };
  subtotalPaise: number;
  discountTotalPaise: number;
  taxTotalPaise: number;
  tdsPaise: number;
  retentionPaise: number;
  grandTotalPaise: number;
  amountPaidPaise: number;
  balanceDuePaise: number;
  currency: string;
  status: InvoiceStatus;
  approvalStatus: ApprovalStatus;
  postingStatus: PostingStatus;
  journalEntryId?: Types.ObjectId;
  cancelledAt?: Date;
  cancelledBy?: Types.ObjectId;
  cancellationReason?: string;
  createdBy?: Types.ObjectId;
  approvedBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
}

const invoiceSchema = new Schema<IInvoice>(
  {
    invoiceNumber: { type: String, required: true, unique: true, trim: true, immutable: true },
    invoiceType: { type: String, enum: INVOICE_TYPES, required: true },
    financialYear: { type: String, required: true, trim: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer' },
    vendorId: { type: Schema.Types.ObjectId, ref: 'Vendor' },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project' },
    quotationId: { type: Schema.Types.ObjectId, ref: 'Quotation' },
    issueDate: { type: Date, required: true },
    dueDate: { type: Date, required: true },
    placeOfSupply: { type: String, trim: true },
    gstDetails: {
      gstin: { type: String, trim: true, uppercase: true },
      reverseCharge: { type: Boolean, default: false },
      cgstPaise: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
      sgstPaise: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
      igstPaise: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
    },
    subtotalPaise: { type: Number, required: true, validate: Number.isInteger, min: 0 },
    discountTotalPaise: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
    taxTotalPaise: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
    tdsPaise: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
    retentionPaise: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
    grandTotalPaise: { type: Number, required: true, validate: Number.isInteger, min: 0 },
    amountPaidPaise: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
    balanceDuePaise: { type: Number, required: true, validate: Number.isInteger, min: 0 },
    currency: { type: String, default: CURRENCY },
    status: { type: String, enum: INVOICE_STATUSES, default: 'draft' },
    approvalStatus: { type: String, enum: APPROVAL_STATUSES, default: 'not_required' },
    postingStatus: { type: String, enum: POSTING_STATUSES, default: 'unposted' },
    journalEntryId: { type: Schema.Types.ObjectId, ref: 'JournalEntry' },
    cancelledAt: { type: Date },
    cancelledBy: { type: Schema.Types.ObjectId, ref: 'User' },
    cancellationReason: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, collection: 'invoices' },
);

invoiceSchema.index({ customerId: 1, issueDate: -1 });
invoiceSchema.index({ projectId: 1, status: 1 });
invoiceSchema.index({ status: 1, dueDate: 1 });

export const Invoice = mongoose.model<IInvoice>('Invoice', invoiceSchema);
