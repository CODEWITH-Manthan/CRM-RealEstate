import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IDepartment extends Document {
  name: string;
  code: string;
  managerId?: Types.ObjectId;
  isActive: boolean;
}

const departmentSchema = new Schema<IDepartment>(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, trim: true, uppercase: true, unique: true },
    managerId: { type: Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, collection: 'departments' },
);

export const Department = mongoose.model<IDepartment>('Department', departmentSchema);
