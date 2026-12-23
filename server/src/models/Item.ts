import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { DEFAULT_GST_RATE_BPS, ITEM_TYPES, type ItemType } from '../utils/constants';

export interface IItem extends Document {
  sku: string;
  name: string;
  description?: string;
  category?: string;
  itemType: ItemType;
  unit: string;
  defaultRatePaise?: number;
  defaultCostPaise?: number;
  taxRateBps: number;
  hsnSacCode?: string;
  minimumStockMilli: number;
  isActive: boolean;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
}

const itemSchema = new Schema<IItem>(
  {
    sku: { type: String, required: true, unique: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    description: { type: String },
    category: { type: String, trim: true },
    itemType: { type: String, enum: ITEM_TYPES, default: 'material' },
    unit: { type: String, required: true, trim: true },
    defaultRatePaise: { type: Number, validate: Number.isInteger, min: 0 },
    // Internal cost: restricted like quotation margins.
    defaultCostPaise: { type: Number, validate: Number.isInteger, min: 0, select: false },
    // [PLACEHOLDER] 18% default until accountant-approved tax codes exist.
    taxRateBps: { type: Number, default: DEFAULT_GST_RATE_BPS, validate: Number.isInteger, min: 0, max: 10000 },
    hsnSacCode: { type: String, trim: true },
    minimumStockMilli: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
    isActive: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, collection: 'items' },
);

itemSchema.index({ category: 1, name: 1 });

export const Item = mongoose.model<IItem>('Item', itemSchema);
