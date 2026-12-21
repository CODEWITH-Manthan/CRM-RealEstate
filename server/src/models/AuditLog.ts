import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IAuditLog extends Document {
  actorUserId?: Types.ObjectId;
  action: string;
  module: string;
  entityType: string;
  entityId?: string;
  timestamp: Date;
  ipAddress?: string;
  userAgent?: string;
  beforeSnapshot?: Record<string, unknown>;
  afterSnapshot?: Record<string, unknown>;
  reason?: string;
  sensitiveAccess: boolean;
  requestId?: string;
}

const auditLogSchema = new Schema<IAuditLog>(
  {
    actorUserId: { type: Schema.Types.ObjectId, ref: 'User' },
    action: { type: String, required: true, trim: true },
    module: { type: String, required: true, trim: true },
    entityType: { type: String, required: true, trim: true },
    entityId: { type: String, trim: true },
    timestamp: { type: Date, default: Date.now, immutable: true },
    ipAddress: { type: String },
    userAgent: { type: String },
    beforeSnapshot: { type: Schema.Types.Mixed },
    afterSnapshot: { type: Schema.Types.Mixed },
    reason: { type: String },
    sensitiveAccess: { type: Boolean, default: false },
    requestId: { type: String },
  },
  {
    collection: 'auditlogs',
    timestamps: false,
    versionKey: false,
  },
);

auditLogSchema.index({ entityType: 1, entityId: 1, timestamp: -1 });
auditLogSchema.index({ actorUserId: 1, timestamp: -1 });
auditLogSchema.index({ module: 1, timestamp: -1 });

// Append-only application guard (DATABASE.md §4.9 & AGENTS.md §7)
const rejectMutation = function () {
  throw new Error('Audit logs are append-only and cannot be updated or deleted.');
};
auditLogSchema.pre('updateOne', rejectMutation);
auditLogSchema.pre('updateMany', rejectMutation);
auditLogSchema.pre('findOneAndUpdate', rejectMutation);
auditLogSchema.pre('deleteOne', rejectMutation);
auditLogSchema.pre('deleteMany', rejectMutation);
auditLogSchema.pre('findOneAndDelete', rejectMutation);

export const AuditLog = mongoose.model<IAuditLog>('AuditLog', auditLogSchema);
