import mongoose, { Schema, type Document, type Types } from 'mongoose';
import {
  APPROVAL_STATUSES,
  CURRENCY,
  TRANSACTION_STATUSES,
  type ApprovalStatus,
  type TransactionStatus,
} from '../utils/constants';

export interface IFinancialTransaction extends Document {
  transactionNumber: string;
  type: 'receipt' | 'payment' | 'refund' | 'transfer' | 'expense';
  transactionDate: Date;
  partyType?: string;
  partyId?: Types.ObjectId;
  projectId?: Types.ObjectId;
  costHeadId?: Types.ObjectId;
  invoiceId?: Types.ObjectId;
  description?: string;
  amountPaise: number;
  taxAmountPaise: number;
  tdsAmountPaise: number;
  netAmountPaise: number;
  currency: string;
  mode: string;
  gatewayProvider?: string;
  gatewayOrderId?: string;
  gatewayReference?: string;
  bankReference?: string;
  chequeNumber?: string;
  status: TransactionStatus;
  approvalStatus: ApprovalStatus;
  failureReason?: string;
  rejectionReason?: string;
  journalEntryId?: Types.ObjectId;
  idempotencyKey?: string;
  createdBy?: Types.ObjectId;
  approvedBy?: Types.ObjectId;
}

const financialTransactionSchema = new Schema<IFinancialTransaction>(
  {
    transactionNumber: { type: String, required: true, unique: true, trim: true },
    type: { type: String, enum: ['receipt', 'payment', 'refund', 'transfer', 'expense'], required: true },
    transactionDate: { type: Date, required: true },
    partyType: { type: String },
    partyId: { type: Schema.Types.ObjectId },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project' },
    costHeadId: { type: Schema.Types.ObjectId, ref: 'CostHead' },
    invoiceId: { type: Schema.Types.ObjectId, ref: 'Invoice' },
    description: { type: String },
    amountPaise: { type: Number, required: true, validate: Number.isInteger, min: 0 },
    taxAmountPaise: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
    tdsAmountPaise: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
    netAmountPaise: { type: Number, required: true, validate: Number.isInteger, min: 0 },
    currency: { type: String, default: CURRENCY },
    mode: { type: String, required: true },
    gatewayProvider: { type: String },
    gatewayOrderId: { type: String },
    // Provider payment id; set only once the gateway confirms the payment.
    gatewayReference: { type: String },
    bankReference: { type: String },
    chequeNumber: { type: String },
    status: { type: String, enum: TRANSACTION_STATUSES, default: 'pending' },
    // Payment status and approval are separate: an offline receipt is `pending` + approval `pending`
    // until a different user approves it; a gateway receipt needs no approver (`not_required`).
    approvalStatus: { type: String, enum: APPROVAL_STATUSES, default: 'not_required' },
    failureReason: { type: String },
    rejectionReason: { type: String },
    journalEntryId: { type: Schema.Types.ObjectId, ref: 'JournalEntry' },
    idempotencyKey: { type: String, sparse: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, collection: 'financialtransactions' },
);

// Partial, not sparse: a compound sparse index still indexes rows that have gatewayProvider but no
// gatewayReference yet, so two `initiated` orders would collide.
financialTransactionSchema.index(
  { gatewayProvider: 1, gatewayReference: 1 },
  { unique: true, partialFilterExpression: { gatewayReference: { $type: 'string' } } },
);
financialTransactionSchema.index(
  { gatewayProvider: 1, gatewayOrderId: 1 },
  { unique: true, partialFilterExpression: { gatewayOrderId: { $type: 'string' } } },
);
// Invoice detail: payments against this invoice.
financialTransactionSchema.index({ invoiceId: 1, transactionDate: -1 });
financialTransactionSchema.index({ projectId: 1, transactionDate: -1 });
financialTransactionSchema.index({ status: 1, transactionDate: -1 });

export const FinancialTransaction = mongoose.model<IFinancialTransaction>(
  'FinancialTransaction',
  financialTransactionSchema,
);
