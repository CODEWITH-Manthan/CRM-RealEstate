import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  phone?: string;
  passwordHash: string;
  roleId: Types.ObjectId;
  departmentId?: Types.ObjectId;
  designation?: string;
  managerId?: Types.ObjectId;
  assignedProjectIds: Types.ObjectId[];
  isActive: boolean;
  twoFactorEnabled: boolean;
  twoFactorSecretEncrypted?: string;
  lastLoginAt?: Date;
  sessionVersion: number;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true, unique: true },
    phone: { type: String, trim: true, sparse: true },
    passwordHash: { type: String, required: true, select: false },
    roleId: { type: Schema.Types.ObjectId, ref: 'Role', required: true },
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department' },
    designation: { type: String, trim: true },
    managerId: { type: Schema.Types.ObjectId, ref: 'User' },
    assignedProjectIds: [{ type: Schema.Types.ObjectId, ref: 'Project' }],
    isActive: { type: Boolean, default: true },
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecretEncrypted: { type: String, select: false },
    lastLoginAt: { type: Date },
    sessionVersion: { type: Number, default: 1 },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, collection: 'users' },
);

userSchema.index({ roleId: 1, departmentId: 1, isActive: 1 });

export const User = mongoose.model<IUser>('User', userSchema);
