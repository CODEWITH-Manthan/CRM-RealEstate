import mongoose, { Schema, type Document } from 'mongoose';

export interface IChartOfAccount extends Document {
  code: string;
  name: string;
  accountType: 'asset' | 'liability' | 'equity' | 'income' | 'direct_cost' | 'overhead';
  parentAccountId?: mongoose.Types.ObjectId;
  normalBalance: 'debit' | 'credit';
  isSystemAccount: boolean;
  isActive: boolean;
}

const chartOfAccountSchema = new Schema<IChartOfAccount>(
  {
    code: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    accountType: {
      type: String,
      enum: ['asset', 'liability', 'equity', 'income', 'direct_cost', 'overhead'],
      required: true,
    },
    parentAccountId: { type: Schema.Types.ObjectId, ref: 'ChartOfAccount' },
    normalBalance: { type: String, enum: ['debit', 'credit'], required: true },
    isSystemAccount: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'chartofaccounts' },
);

export const ChartOfAccount = mongoose.model<IChartOfAccount>('ChartOfAccount', chartOfAccountSchema);
