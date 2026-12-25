import mongoose, { Schema, type Document, type Types } from 'mongoose';
import { LEAD_SOURCES, LEAD_STAGES, type LeadSource, type LeadStage } from '../utils/constants';

export interface ILead extends Document {
  leadCode: string;
  name: string;
  phone: string;
  phoneNormalized: string;
  email?: string;
  city?: string;
  budgetPaise?: number;
  propertyType?: string;
  constructionType?: string;
  plotSize?: string;
  timeline?: string;
  source: LeadSource;
  campaign?: string;
  stage: LeadStage;
  lostReason?: string;
  score: number;
  tags: string[];
  ownerId?: Types.ObjectId;
  departmentId?: Types.ObjectId;
  nextFollowUpAt?: Date;
  lastContactedAt?: Date;
  convertedAt?: Date;
  customerId?: Types.ObjectId;
  projectId?: Types.ObjectId;
  quotationId?: Types.ObjectId;
  consent?: {
    whatsappOptIn: boolean;
    recordedAt?: Date;
    source?: string;
  };
  notes?: string;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
}

const leadSchema = new Schema<ILead>(
  {
    leadCode: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    phoneNormalized: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    city: { type: String, trim: true },
    budgetPaise: { type: Number, validate: Number.isInteger, min: 0 },
    propertyType: { type: String, trim: true },
    constructionType: { type: String, trim: true },
    plotSize: { type: String, trim: true },
    timeline: { type: String, trim: true },
    source: { type: String, enum: LEAD_SOURCES, required: true },
    campaign: { type: String, trim: true },
    stage: { type: String, enum: LEAD_STAGES, default: 'new' },
    lostReason: { type: String, trim: true },
    score: { type: Number, default: 0, min: 0, max: 100 },
    tags: [{ type: String, trim: true }],
    ownerId: { type: Schema.Types.ObjectId, ref: 'User' },
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department' },
    nextFollowUpAt: { type: Date },
    lastContactedAt: { type: Date },
    convertedAt: { type: Date },
    customerId: { type: Schema.Types.ObjectId, ref: 'Customer' },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project' },
    quotationId: { type: Schema.Types.ObjectId, ref: 'Quotation' },
    consent: {
      whatsappOptIn: { type: Boolean, default: false },
      recordedAt: { type: Date },
      source: { type: String },
    },
    notes: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, collection: 'leads' },
);

// One lead per phone number (step B rule 3). Duplicate enquiries return 409 with the existing lead code.
leadSchema.index({ phoneNormalized: 1 }, { unique: true });
leadSchema.index({ departmentId: 1, stage: 1, createdAt: -1 });
leadSchema.index({ ownerId: 1, stage: 1, nextFollowUpAt: 1 });
leadSchema.index({ source: 1, createdAt: -1 });

export const Lead = mongoose.model<ILead>('Lead', leadSchema);
