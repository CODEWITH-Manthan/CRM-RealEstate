import mongoose, { Schema, type Document, type Types } from 'mongoose';
import {
  APPROVAL_STATUSES,
  JOURNAL_STATUSES,
  type ApprovalStatus,
  type JournalStatus,
} from '../utils/constants';
import { validateBalancedJournalLines } from '../utils/money';

export interface JournalLine {
  accountId: Types.ObjectId;
  debitPaise: number;
  creditPaise: number;
  partyType?: string;
  partyId?: Types.ObjectId;
  projectId?: Types.ObjectId;
  costHeadId?: Types.ObjectId;
  narration?: string;
}

export interface IJournalEntry extends Document {
  entryNumber: string;
  entryDate: Date;
  financialPeriodId?: Types.ObjectId;
  sourceType: string;
  sourceId?: Types.ObjectId;
  description: string;
  projectId?: Types.ObjectId;
  departmentId?: Types.ObjectId;
  lines: JournalLine[];
  totalDebitPaise: number;
  totalCreditPaise: number;
  status: JournalStatus;
  approvalStatus: ApprovalStatus;
  postedAt?: Date;
  postedBy?: Types.ObjectId;
  reversalOfId?: Types.ObjectId;
  reversalReason?: string;
  createdBy?: Types.ObjectId;
  approvedBy?: Types.ObjectId;
}

const journalLineSchema = new Schema<JournalLine>(
  {
    accountId: { type: Schema.Types.ObjectId, ref: 'ChartOfAccount', required: true },
    debitPaise: { type: Number, required: true, default: 0, validate: Number.isInteger, min: 0 },
    creditPaise: { type: Number, required: true, default: 0, validate: Number.isInteger, min: 0 },
    partyType: { type: String },
    partyId: { type: Schema.Types.ObjectId },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project' },
    costHeadId: { type: Schema.Types.ObjectId, ref: 'CostHead' },
    narration: { type: String },
  },
  { _id: false },
);

const journalEntrySchema = new Schema<IJournalEntry>(
  {
    entryNumber: { type: String, required: true, unique: true, trim: true },
    entryDate: { type: Date, required: true },
    financialPeriodId: { type: Schema.Types.ObjectId, ref: 'FinancialPeriod' },
    sourceType: { type: String, required: true, trim: true },
    sourceId: { type: Schema.Types.ObjectId },
    description: { type: String, required: true, trim: true },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project' },
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department' },
    lines: { type: [journalLineSchema], required: true },
    totalDebitPaise: { type: Number, required: true, validate: Number.isInteger, min: 0 },
    totalCreditPaise: { type: Number, required: true, validate: Number.isInteger, min: 0 },
    status: { type: String, enum: JOURNAL_STATUSES, default: 'DRAFT' },
    approvalStatus: { type: String, enum: APPROVAL_STATUSES, default: 'pending' },
    postedAt: { type: Date },
    postedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    reversalOfId: { type: Schema.Types.ObjectId, ref: 'JournalEntry' },
    reversalReason: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, collection: 'journalentries' },
);

journalEntrySchema.pre('validate', function () {
  const result = validateBalancedJournalLines(this.lines);
  this.totalDebitPaise = result.totalDebitPaise;
  this.totalCreditPaise = result.totalCreditPaise;
  if (this.status === 'POSTED' && !result.balanced) {
    throw new Error('Cannot post an unbalanced journal entry: total debits must equal total credits.');
  }
});

// Prevent hard deletion of journal entries (DATABASE.md §7 & AGENTS.md §6)
const blockDelete = function () {
  throw new Error('Journal entries cannot be hard-deleted. Use a reversal entry with a reason.');
};
journalEntrySchema.pre('deleteOne', blockDelete);
journalEntrySchema.pre('deleteMany', blockDelete);
journalEntrySchema.pre('findOneAndDelete', blockDelete);

journalEntrySchema.index({ entryDate: 1, status: 1 });
journalEntrySchema.index({ projectId: 1, entryDate: -1 });
journalEntrySchema.index({ sourceType: 1, sourceId: 1 });

export const JournalEntry = mongoose.model<IJournalEntry>('JournalEntry', journalEntrySchema);
