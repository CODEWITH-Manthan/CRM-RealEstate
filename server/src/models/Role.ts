import mongoose, { Schema, type Document, type Types } from 'mongoose';
import {
  DATA_SCOPES,
  MODULES,
  PERMISSION_ACTIONS,
  ROLE_TIERS,
  type DataScope,
  type ModuleCode,
  type PermissionAction,
  type RoleTier,
} from '../utils/constants';

export interface RolePermission {
  module: ModuleCode;
  actions: PermissionAction[];
}

export interface IRole extends Document {
  name: string;
  code: string;
  tier: RoleTier;
  isSystemRole: boolean;
  permissions: RolePermission[];
  dataScope: DataScope;
  isActive: boolean;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
}

const permissionSchema = new Schema<RolePermission>(
  {
    module: { type: String, enum: MODULES, required: true },
    actions: [{ type: String, enum: PERMISSION_ACTIONS, required: true }],
  },
  { _id: false },
);

const roleSchema = new Schema<IRole>(
  {
    name: { type: String, required: true, trim: true, unique: true },
    code: { type: String, required: true, trim: true, lowercase: true, unique: true },
    tier: { type: String, enum: Object.values(ROLE_TIERS), required: true },
    isSystemRole: { type: Boolean, default: false },
    permissions: { type: [permissionSchema], default: [] },
    dataScope: { type: String, enum: Object.values(DATA_SCOPES), default: DATA_SCOPES.OWN },
    isActive: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, collection: 'roles' },
);

export const Role = mongoose.model<IRole>('Role', roleSchema);
