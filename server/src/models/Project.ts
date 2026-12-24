import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IProject extends Document {
  projectCode: string;
  name: string;
  customerId: Types.ObjectId;
  leadId?: Types.ObjectId;
  quotationId?: Types.ObjectId;
  projectType?: string;
  siteAddress?: string;
  startDate?: Date;
  expectedEndDate?: Date;
  actualEndDate?: Date;
  projectManagerId?: Types.ObjectId;
  assignedUserIds: Types.ObjectId[];
  status: 'planned' | 'active' | 'on_hold' | 'completed' | 'cancelled';
  progressPercentage: number;
  contractValuePaise: number;
  budgetTotalPaise: number;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
}

const projectSchema = new Schema<IProject>(
  {
    projectCode: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer', required: true },
    leadId: { type: Schema.Types.ObjectId, ref: 'Lead' },
    quotationId: { type: Schema.Types.ObjectId, ref: 'Quotation' },
    projectType: { type: String, trim: true },
    siteAddress: { type: String },
    startDate: { type: Date },
    expectedEndDate: { type: Date },
    actualEndDate: { type: Date },
    projectManagerId: { type: Schema.Types.ObjectId, ref: 'User' },
    assignedUserIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    status: {
      type: String,
      enum: ['planned', 'active', 'on_hold', 'completed', 'cancelled'],
      default: 'planned',
    },
    progressPercentage: { type: Number, default: 0, min: 0, max: 100 },
    // Quotation grand total at acceptance (incl. GST).
    contractValuePaise: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
    budgetTotalPaise: { type: Number, default: 0, validate: Number.isInteger, min: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, collection: 'projects' },
);

projectSchema.index({ customerId: 1, status: 1 });
projectSchema.index({ projectManagerId: 1, status: 1 });

export const Project = mongoose.model<IProject>('Project', projectSchema);
