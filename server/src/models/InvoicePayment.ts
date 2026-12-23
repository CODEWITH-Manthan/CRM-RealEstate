import mongoose, { Schema, type Document, type Types } from 'mongoose';

/** Allocation of a posted receipt (FinancialTransaction) to an invoice. Append-only. */
export interface IInvoicePayment extends Document {
  invoiceId: Types.ObjectId;
  transactionId: Types.ObjectId;
  amountAppliedPaise: number;
  appliedAt: Date;
  appliedBy?: Types.ObjectId;
}

const invoicePaymentSchema = new Schema<IInvoicePayment>(
  {
    invoiceId: { type: Schema.Types.ObjectId, ref: 'Invoice', required: true },
    transactionId: { type: Schema.Types.ObjectId, ref: 'FinancialTransaction', required: true },
    amountAppliedPaise: { type: Number, required: true, validate: Number.isInteger, min: 1 },
    appliedAt: { type: Date, required: true, default: () => new Date() },
    appliedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, collection: 'invoicepayments' },
);

// Invoice detail: list of payments applied.
invoicePaymentSchema.index({ invoiceId: 1, appliedAt: -1 });
// A receipt can be applied to a given invoice only once.
invoicePaymentSchema.index({ transactionId: 1, invoiceId: 1 }, { unique: true });

function blockDelete(): never {
  throw new Error('Invoice payment allocations cannot be hard-deleted.');
}
invoicePaymentSchema.pre('deleteOne', blockDelete);
invoicePaymentSchema.pre('deleteMany', blockDelete);
invoicePaymentSchema.pre('findOneAndDelete', blockDelete);

export const InvoicePayment = mongoose.model<IInvoicePayment>('InvoicePayment', invoicePaymentSchema);
