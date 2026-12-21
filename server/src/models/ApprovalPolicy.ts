import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { CURRENCY, ROLE_TIERS, type RoleTier } from '../utils/constants';

export interface IApprovalPolicy extends Document {
  module: string;
  action: string;
  amountFromPaise: number;
  amountToPaise?: number;
  currency: string;
  requiredTier: RoleTier;
  requiresDifferentApprover: boolean;
  isActive: boolean;
}

const approvalPolicySchema = new Schema<IApprovalPolicy>(
  {
    module: { type: String, required: true, trim: true },
    action: { type: String, required: true, trim: true },
    amountFromPaise: { type: Number, required: true, default: 0, validate: Number.isInteger, min: 0 },
    amountToPaise: { type: Number, validate: Number.isInteger, min: 0 },
    currency: { type: String, default: CURRENCY },
    requiredTier: { type: String, enum: Object.values(ROLE_TIERS), required: true },
    requiresDifferentApprover: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'approvalpolicies' },
);

approvalPolicySchema.index({ module: 1, action: 1, isActive: 1 });

export interface IStore extends Document {
  name: string;
  code: string;
  siteProjectId?: Types.ObjectId;
  address?: string;
  storekeeperId?: Types.ObjectId;
  isActive: boolean;
}

const storeSchema = new Schema<IStore>(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, trim: true, uppercase: true },
    siteProjectId: { type: Schema.Types.ObjectId, ref: 'Project' },
    address: { type: String },
    storekeeperId: { type: Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'stores' },
);

export const ApprovalPolicy = mongoose.model<IApprovalPolicy>('ApprovalPolicy', approvalPolicySchema);
export const Store = mongoose.model<IStore>('Store', storeSchema);
