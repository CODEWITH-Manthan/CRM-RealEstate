import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface ICostHead extends Document {
  code: string;
  name: string;
  category?: string;
  ledgerAccountId: Types.ObjectId;
  isDirectCost: boolean;
  isActive: boolean;
}

const costHeadSchema = new Schema<ICostHead>(
  {
    code: { type: String, required: true, unique: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, trim: true },
    // Ledger account debited when an expense is booked against this head.
    ledgerAccountId: { type: Schema.Types.ObjectId, ref: 'ChartOfAccount', required: true },
    isDirectCost: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'costheads' },
);

export const CostHead = mongoose.model<ICostHead>('CostHead', costHeadSchema);
