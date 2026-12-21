import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { STOCK_MOVEMENT_TYPES, type StockMovementType } from '../utils/constants';

export interface IStockBalance extends Document {
  itemId: Types.ObjectId;
  storeId: Types.ObjectId;
  quantityOnHandMilli: number;
  quantityReservedMilli: number;
  quantityAvailableMilli: number;
  lastMovementAt?: Date;
}

const stockBalanceSchema = new Schema<IStockBalance>(
  {
    itemId: { type: Schema.Types.ObjectId, ref: 'Item', required: true },
    storeId: { type: Schema.Types.ObjectId, ref: 'Store', required: true },
    quantityOnHandMilli: { type: Number, required: true, default: 0, validate: Number.isInteger },
    quantityReservedMilli: { type: Number, required: true, default: 0, validate: Number.isInteger },
    quantityAvailableMilli: { type: Number, required: true, default: 0, validate: Number.isInteger },
    lastMovementAt: { type: Date },
  },
  { timestamps: true, collection: 'stockbalances' },
);

stockBalanceSchema.index({ itemId: 1, storeId: 1 }, { unique: true });

export interface IStockMovement extends Document {
  movementNumber: string;
  itemId: Types.ObjectId;
  movementType: StockMovementType;
  quantityMilli: number;
  unit: string;
  fromStoreId?: Types.ObjectId;
  toStoreId?: Types.ObjectId;
  projectId?: Types.ObjectId;
  unitCostPaise?: number;
  totalCostPaise?: number;
  reason?: string;
  createdBy?: Types.ObjectId;
  approvedBy?: Types.ObjectId;
}

const stockMovementSchema = new Schema<IStockMovement>(
  {
    movementNumber: { type: String, required: true, unique: true, trim: true },
    itemId: { type: Schema.Types.ObjectId, ref: 'Item', required: true },
    movementType: { type: String, enum: STOCK_MOVEMENT_TYPES, required: true },
    quantityMilli: { type: Number, required: true, validate: Number.isInteger, min: 1 },
    unit: { type: String, required: true },
    fromStoreId: { type: Schema.Types.ObjectId, ref: 'Store' },
    toStoreId: { type: Schema.Types.ObjectId, ref: 'Store' },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project' },
    unitCostPaise: { type: Number, validate: Number.isInteger, min: 0 },
    totalCostPaise: { type: Number, validate: Number.isInteger, min: 0 },
    reason: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, collection: 'stockmovements' },
);

stockMovementSchema.index({ itemId: 1, createdAt: -1 });
stockMovementSchema.index({ projectId: 1, createdAt: -1 });

export const StockBalance = mongoose.model<IStockBalance>('StockBalance', stockBalanceSchema);
export const StockMovement = mongoose.model<IStockMovement>('StockMovement', stockMovementSchema);
