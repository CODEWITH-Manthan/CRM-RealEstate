import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { MILESTONE_STATUSES, type MilestoneStatus } from '../utils/constants';

export interface IMilestone extends Document {
  projectId: Types.ObjectId;
  sequence: number;
  name: string;
  description?: string;
  plannedDate?: Date;
  completedAt?: Date;
  completionPercentage: number;
  billablePercentageBps: number;
  billableAmountPaise: number;
  status: MilestoneStatus;
  invoiceId?: Types.ObjectId;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
}

const milestoneSchema = new Schema<IMilestone>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    sequence: { type: Number, required: true, validate: Number.isInteger, min: 1 },
    name: { type: String, required: true, trim: true },
    description: { type: String },
    plannedDate: { type: Date },
    completedAt: { type: Date },
    completionPercentage: { type: Number, default: 0, min: 0, max: 100 },
    billablePercentageBps: { type: Number, required: true, validate: Number.isInteger, min: 0, max: 10000 },
    billableAmountPaise: { type: Number, required: true, validate: Number.isInteger, min: 0 },
    status: { type: String, enum: MILESTONE_STATUSES, default: 'upcoming' },
    invoiceId: { type: Schema.Types.ObjectId, ref: 'Invoice' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, collection: 'milestones' },
);

// One row per schedule position; a repeated quotation accept cannot duplicate milestones.
milestoneSchema.index({ projectId: 1, sequence: 1 }, { unique: true });

export const Milestone = mongoose.model<IMilestone>('Milestone', milestoneSchema);
