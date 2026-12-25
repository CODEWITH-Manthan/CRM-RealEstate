import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { GST_STATE_CODE_PATTERN } from '../utils/constants';

export interface ICustomer extends Document {
  customerCode: string;
  name: string;
  contactName?: string;
  phone: string;
  email?: string;
  billingAddress?: string;
  siteAddress?: string;
  city?: string;
  stateCode: string;
  gstin?: string;
  panEncrypted?: string;
  sourceLeadId?: Types.ObjectId;
  ownerId?: Types.ObjectId;
  departmentId?: Types.ObjectId;
  status: 'active' | 'inactive';
  notes?: string;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
}

const customerSchema = new Schema<ICustomer>(
  {
    customerCode: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    contactName: { type: String, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    billingAddress: { type: String },
    siteAddress: { type: String },
    city: { type: String, trim: true },
    // 2-digit GST state code; compared with COMPANY_STATE_CODE to choose CGST+SGST or IGST.
    stateCode: { type: String, required: true, trim: true, match: GST_STATE_CODE_PATTERN },
    gstin: { type: String, trim: true, uppercase: true },
    panEncrypted: { type: String, select: false },
    sourceLeadId: { type: Schema.Types.ObjectId, ref: 'Lead' },
    // Data scope: OWN users see customers they own; DEPARTMENT users see their department's.
    ownerId: { type: Schema.Types.ObjectId, ref: 'User' },
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department' },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    notes: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, collection: 'customers' },
);

customerSchema.index({ name: 1 });
customerSchema.index({ gstin: 1 }, { sparse: true });
customerSchema.index({ ownerId: 1, createdAt: -1 });
customerSchema.index({ departmentId: 1, createdAt: -1 });
// A lead converts into at most one customer.
customerSchema.index(
  { sourceLeadId: 1 },
  { unique: true, partialFilterExpression: { sourceLeadId: { $type: 'objectId' } } },
);

customerSchema.pre('validate', function () {
  // A GSTIN starts with the registrant's state code.
  if (this.gstin && this.stateCode && this.gstin.slice(0, 2) !== this.stateCode) {
    this.invalidate('gstin', 'GSTIN must start with the customer state code.');
  }
});

export const Customer = mongoose.model<ICustomer>('Customer', customerSchema);
