import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { CURRENCY, TRANSACTION_STATUSES, type TransactionStatus } from '../utils/constants';

export interface IFinancialTransaction extends Document {
  transactionNumber: string;
  type: 'receipt' | 'payment' | 'refund' | 'transfer' | 'expense';
  transactionDate: Date;
  partyType?: string;
  partyId?: Types.ObjectId;
  projectId?: Types.ObjectId;
  invoiceId?: Types.ObjectId;
  amountPaise: number;
  taxAmountPaise: number;
  tdsAmountPaise: number;
  netAmountPaise: number;
  currency: string;
  mode: string;
  gatewayProvider?: string;
  gatewayReference?: string;
  bankReference?: string;
  chequeNumber?: string;
  status: TransactionStatus;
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
    invoiceId: { type: Schema.Types.ObjectId, ref: 'Invoice' },
    amountPaise: { type: Number, required: true, validate: Number.isInteger, min: 0 },
    taxAmountPaise: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
    tdsAmountPaise: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
    netAmountPaise: { type: Number, required: true, validate: Number.isInteger, min: 0 },
    currency: { type: String, default: CURRENCY },
    mode: { type: String, required: true },
    gatewayProvider: { type: String },
    gatewayReference: { type: String },
    bankReference: { type: String },
    chequeNumber: { type: String },
    status: { type: String, enum: TRANSACTION_STATUSES, default: 'pending' },
    journalEntryId: { type: Schema.Types.ObjectId, ref: 'JournalEntry' },
    idempotencyKey: { type: String, sparse: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, collection: 'financialtransactions' },
);

financialTransactionSchema.index({ gatewayProvider: 1, gatewayReference: 1 }, { unique: true, sparse: true });
financialTransactionSchema.index({ projectId: 1, transactionDate: -1 });
financialTransactionSchema.index({ status: 1, transactionDate: -1 });

export const FinancialTransaction = mongoose.model<IFinancialTransaction>(
  'FinancialTransaction',
  financialTransactionSchema,
);
