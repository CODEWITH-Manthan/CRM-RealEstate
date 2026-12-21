import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface ICustomer extends Document {
  customerCode: string;
  name: string;
  phone: string;
  email?: string;
  billingAddress?: string;
  siteAddress?: string;
  gstin?: string;
  panEncrypted?: string;
  sourceLeadId?: Types.ObjectId;
  status: 'active' | 'inactive';
  notes?: string;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
}

const customerSchema = new Schema<ICustomer>(
  {
    customerCode: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    billingAddress: { type: String },
    siteAddress: { type: String },
    gstin: { type: String, trim: true, uppercase: true },
    panEncrypted: { type: String, select: false },
    sourceLeadId: { type: Schema.Types.ObjectId, ref: 'Lead' },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    notes: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, collection: 'customers' },
);

customerSchema.index({ name: 1 });
customerSchema.index({ gstin: 1 }, { sparse: true });

export const Customer = mongoose.model<ICustomer>('Customer', customerSchema);
