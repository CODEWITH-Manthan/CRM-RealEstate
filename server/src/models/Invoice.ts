import mongoose, { Schema, type Document, type Types } from 'mongoose';
import {
  APPROVAL_STATUSES,
  CURRENCY,
  INVOICE_STATUSES,
  INVOICE_TYPES,
  POSTING_STATUSES,
  SUPPLY_TYPES,
  type ApprovalStatus,
  type InvoiceStatus,
  type InvoiceType,
  type PostingStatus,
  type SupplyType,
} from '../utils/constants';

export interface IInvoiceLine {
  description: string;
  hsnSac?: string;
  quantityMilli: number;
  unit: string;
  ratePaise: number;
  discountPaise: number;
  taxRateBps: number;
  taxablePaise: number;
  taxPaise: number;
  lineTotalPaise: number;
}

export interface IInvoice extends Document {
  /** Allocated only when the invoice is issued; absent on drafts. */
  invoiceNumber?: string;
  invoiceType: InvoiceType;
  financialYear: string;
  customerId?: Types.ObjectId;
  vendorId?: Types.ObjectId;
  projectId?: Types.ObjectId;
  quotationId?: Types.ObjectId;
  milestoneId?: Types.ObjectId;
  issueDate?: Date;
  dueDate?: Date;
  placeOfSupply?: string;
  supplyType: SupplyType;
  partySnapshot?: { name: string; gstin?: string; billingAddress?: string; stateCode: string };
  lineItems: IInvoiceLine[];
  gstDetails: {
    gstin?: string;
    reverseCharge: boolean;
    cgstPaise: number;
    sgstPaise: number;
    igstPaise: number;
  };
  subtotalPaise: number;
  discountTotalPaise: number;
  taxablePaise: number;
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
    // Not `immutable`: it must be settable once at issue. The pre-save guard below blocks later changes.
    invoiceNumber: { type: String, trim: true },
    invoiceType: { type: String, enum: INVOICE_TYPES, required: true },
    financialYear: { type: String, required: true, trim: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer' },
    vendorId: { type: Schema.Types.ObjectId, ref: 'Vendor' },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project' },
    quotationId: { type: Schema.Types.ObjectId, ref: 'Quotation' },
    milestoneId: { type: Schema.Types.ObjectId, ref: 'Milestone' },
    issueDate: { type: Date },
    dueDate: { type: Date },
    // GST state code of the place of supply.
    placeOfSupply: { type: String, trim: true },
    supplyType: { type: String, enum: SUPPLY_TYPES, required: true },
    // Customer details frozen at creation so later customer edits don't change issued invoices.
    partySnapshot: {
      type: new Schema(
        {
          name: { type: String, required: true },
          gstin: { type: String },
          billingAddress: { type: String },
          stateCode: { type: String, required: true },
        },
        { _id: false },
      ),
    },
    lineItems: [
      {
        description: { type: String, required: true },
        hsnSac: { type: String, trim: true },
        quantityMilli: { type: Number, required: true, validate: Number.isInteger, min: 0 },
        unit: { type: String, required: true },
        ratePaise: { type: Number, required: true, validate: Number.isInteger, min: 0 },
        discountPaise: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
        taxRateBps: { type: Number, required: true, validate: Number.isInteger, min: 0, max: 10000 },
        taxablePaise: { type: Number, required: true, validate: Number.isInteger, min: 0 },
        taxPaise: { type: Number, required: true, validate: Number.isInteger, min: 0 },
        lineTotalPaise: { type: Number, required: true, validate: Number.isInteger, min: 0 },
      },
    ],
    gstDetails: {
      gstin: { type: String, trim: true, uppercase: true },
      reverseCharge: { type: Boolean, default: false },
      cgstPaise: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
      sgstPaise: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
      igstPaise: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
    },
    subtotalPaise: { type: Number, required: true, validate: Number.isInteger, min: 0 },
    discountTotalPaise: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
    taxablePaise: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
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

invoiceSchema.pre('validate', function () {
  // Drafts have no number or dates; anything past draft (issued or cancelled-after-issue) must.
  const issued = this.postingStatus !== 'unposted' || Boolean(this.invoiceNumber);
  if (issued) {
    if (!this.invoiceNumber) this.invalidate('invoiceNumber', 'An issued invoice requires invoiceNumber.');
    if (!this.issueDate) this.invalidate('issueDate', 'An issued invoice requires issueDate.');
    if (!this.dueDate) this.invalidate('dueDate', 'An issued invoice requires dueDate.');
  }
});

invoiceSchema.pre('save', async function () {
  if (this.isNew || !this.isModified('invoiceNumber')) return;
  const previous = await Invoice.findById(this._id).select('invoiceNumber').lean();
  if (previous?.invoiceNumber) {
    throw new Error('An issued invoice number cannot be changed.');
  }
});

// Unique once allocated. Partial (not sparse) so drafts without a number never collide,
// even if a null is ever written.
invoiceSchema.index(
  { invoiceNumber: 1 },
  { unique: true, partialFilterExpression: { invoiceNumber: { $type: 'string' } } },
);
invoiceSchema.index({ customerId: 1, issueDate: -1 });
invoiceSchema.index({ projectId: 1, status: 1 });
invoiceSchema.index({ status: 1, dueDate: 1 });

export const Invoice = mongoose.model<IInvoice>('Invoice', invoiceSchema);
