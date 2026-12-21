import mongoose, { Schema, type Document } from 'mongoose';

export interface IVendor extends Document {
  vendorCode: string;
  name: string;
  vendorType: 'vendor' | 'contractor' | 'both';
  phone?: string;
  email?: string;
  address?: string;
  gstin?: string;
  panEncrypted?: string;
  bankDetailsEncrypted?: string;
  paymentTerms?: string;
  status: 'active' | 'inactive';
}

const vendorSchema = new Schema<IVendor>(
  {
    vendorCode: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    vendorType: { type: String, enum: ['vendor', 'contractor', 'both'], default: 'vendor' },
    phone: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
    address: { type: String },
    gstin: { type: String, trim: true, uppercase: true },
    panEncrypted: { type: String, select: false },
    bankDetailsEncrypted: { type: String, select: false },
    paymentTerms: { type: String },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true, collection: 'vendors' },
);

export const Vendor = mongoose.model<IVendor>('Vendor', vendorSchema);
