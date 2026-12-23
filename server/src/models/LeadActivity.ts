import mongoose, { Schema, type Document, type Types } from 'mongoose';
import {
  FOLLOW_UP_TYPES,
  LEAD_ACTIVITY_TYPES,
  type FollowUpType,
  type LeadActivityType,
} from '../utils/constants';

/**
 * Lead timeline entry. A scheduled follow-up is an activity with `dueAt` and `followUpType` set;
 * it is open until `completedAt` is set. Follow-up status (overdue / due_today / scheduled) is
 * derived on read, never stored.
 */
export interface ILeadActivity extends Document {
  leadId: Types.ObjectId;
  type: LeadActivityType;
  followUpType?: FollowUpType;
  title: string;
  description?: string;
  dueAt?: Date;
  completedAt?: Date;
  outcome?: string;
  assignedTo?: Types.ObjectId;
  createdBy?: Types.ObjectId;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const leadActivitySchema = new Schema<ILeadActivity>(
  {
    leadId: { type: Schema.Types.ObjectId, ref: 'Lead', required: true },
    type: { type: String, enum: LEAD_ACTIVITY_TYPES, required: true },
    followUpType: { type: String, enum: FOLLOW_UP_TYPES },
    title: { type: String, required: true, trim: true },
    description: { type: String },
    dueAt: { type: Date },
    completedAt: { type: Date },
    outcome: { type: String },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true, collection: 'leadactivities' },
);

leadActivitySchema.pre('validate', function () {
  if (this.followUpType && !this.dueAt) {
    this.invalidate('dueAt', 'A scheduled follow-up requires dueAt.');
  }
});

// Lead detail timeline.
leadActivitySchema.index({ leadId: 1, createdAt: -1 });
// Calendar / "my follow-ups" by owner and due date, open items first.
leadActivitySchema.index({ assignedTo: 1, dueAt: 1, completedAt: 1 });

export const LeadActivity = mongoose.model<ILeadActivity>('LeadActivity', leadActivitySchema);
