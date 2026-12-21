import mongoose, { Schema, type Document } from 'mongoose';

export interface INumberingSequence extends Document {
  documentType: string;
  financialYear: string;
  prefix: string;
  nextNumber: number;
  padding: number;
  isActive: boolean;
}

const numberingSequenceSchema = new Schema<INumberingSequence>(
  {
    documentType: { type: String, required: true, trim: true },
    financialYear: { type: String, required: true, trim: true },
    prefix: { type: String, required: true, trim: true },
    nextNumber: { type: Number, required: true, default: 1, min: 1 },
    padding: { type: Number, required: true, default: 4, min: 1 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'numberingsequences' },
);

numberingSequenceSchema.index({ documentType: 1, financialYear: 1 }, { unique: true });

export const NumberingSequence = mongoose.model<INumberingSequence>(
  'NumberingSequence',
  numberingSequenceSchema,
);
