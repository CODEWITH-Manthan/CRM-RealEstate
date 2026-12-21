import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IFinancialPeriod extends Document {
  financialYear: string;
  periodStart: Date;
  periodEnd: Date;
  status: 'open' | 'locked';
  lockedAt?: Date;
  lockedBy?: Types.ObjectId;
}

const financialPeriodSchema = new Schema<IFinancialPeriod>(
  {
    financialYear: { type: String, required: true, trim: true },
    periodStart: { type: Date, required: true },
    periodEnd: { type: Date, required: true },
    status: { type: String, enum: ['open', 'locked'], default: 'open' },
    lockedAt: { type: Date },
    lockedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, collection: 'financialperiods' },
);

financialPeriodSchema.index({ financialYear: 1, periodStart: 1, periodEnd: 1 }, { unique: true });

export const FinancialPeriod = mongoose.model<IFinancialPeriod>('FinancialPeriod', financialPeriodSchema);
