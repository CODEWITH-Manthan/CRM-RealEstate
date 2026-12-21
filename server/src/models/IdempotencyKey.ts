import mongoose, { Schema, type Document } from 'mongoose';

export interface IIdempotencyKey extends Document {
  key: string;
  scope: string;
  requestHash: string;
  responseReference?: string;
  status: 'processing' | 'completed' | 'failed';
  expiresAt: Date;
}

const idempotencyKeySchema = new Schema<IIdempotencyKey>(
  {
    key: { type: String, required: true, trim: true },
    scope: { type: String, required: true, trim: true },
    requestHash: { type: String, required: true },
    responseReference: { type: String },
    status: { type: String, enum: ['processing', 'completed', 'failed'], default: 'processing' },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true, collection: 'idempotencykeys' },
);

idempotencyKeySchema.index({ key: 1, scope: 1 }, { unique: true });
idempotencyKeySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const IdempotencyKey = mongoose.model<IIdempotencyKey>('IdempotencyKey', idempotencyKeySchema);
