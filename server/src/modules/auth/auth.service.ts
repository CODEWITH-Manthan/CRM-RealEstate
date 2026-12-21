import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { AuditLog, Role, User } from '../../models';
import { AppError } from '../../utils/AppError';
import { ERROR_CODES, type RoleTier } from '../../utils/constants';
import type { AccessTokenPayload, RolePermissionEntry } from '../../middleware/auth';

interface AuditMeta {
  ipAddress?: string;
  userAgent?: string;
  requestId?: string;
}

interface RefreshTokenPayload {
  sub: string;
  sessionVersion: number;
  type: 'refresh';
}

function buildPublicUser(user: {
  _id: unknown;
  name: string;
  email: string;
  designation?: string;
  departmentId?: unknown;
  assignedProjectIds: unknown[];
  roleId: unknown;
  isActive: boolean;
  twoFactorEnabled: boolean;
}, role: { _id: unknown; code: string; name: string; tier: RoleTier; dataScope: string; permissions: RolePermissionEntry[] }) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    designation: user.designation,
    departmentId: user.departmentId ? String(user.departmentId) : undefined,
    assignedProjectIds: (user.assignedProjectIds ?? []).map(String),
    isActive: user.isActive,
    twoFactorEnabled: user.twoFactorEnabled,
    role: {
      id: String(role._id),
      code: role.code,
      name: role.name,
      tier: role.tier,
      dataScope: role.dataScope,
      permissions: role.permissions,
    },
  };
}

function signTokens(user: {
  _id: unknown;
  email: string;
  name: string;
  departmentId?: unknown;
  assignedProjectIds: unknown[];
  sessionVersion: number;
}, role: {
  _id: unknown;
  code: string;
  tier: RoleTier;
  dataScope: AccessTokenPayload['dataScope'];
  permissions: RolePermissionEntry[];
}) {
  const accessPayload: AccessTokenPayload = {
    sub: String(user._id),
    email: user.email,
    name: user.name,
    roleId: String(role._id),
    roleCode: role.code,
    roleTier: role.tier,
    departmentId: user.departmentId ? String(user.departmentId) : undefined,
    assignedProjectIds: (user.assignedProjectIds ?? []).map(String),
    dataScope: role.dataScope,
    permissions: role.permissions,
    sessionVersion: user.sessionVersion,
    type: 'access',
  };

  const refreshPayload: RefreshTokenPayload = {
    sub: String(user._id),
    sessionVersion: user.sessionVersion,
    type: 'refresh',
  };

  const accessToken = jwt.sign(accessPayload, env.ACCESS_TOKEN_SECRET, {
    expiresIn: env.ACCESS_TOKEN_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
  const refreshToken = jwt.sign(refreshPayload, env.REFRESH_TOKEN_SECRET, {
    expiresIn: env.REFRESH_TOKEN_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });

  return { accessToken, refreshToken };
}

export async function loginWithEmailPassword(email: string, password: string, meta: AuditMeta) {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  if (!user) {
    await AuditLog.create({
      action: 'AUTH_LOGIN_FAILED',
      module: 'auth',
      entityType: 'User',
      reason: 'Unknown email',
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      requestId: meta.requestId,
      sensitiveAccess: false,
    });
    throw new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Invalid email or password.');
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    await AuditLog.create({
      actorUserId: user._id,
      action: 'AUTH_LOGIN_FAILED',
      module: 'auth',
      entityType: 'User',
      entityId: String(user._id),
      reason: 'Invalid password',
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      requestId: meta.requestId,
      sensitiveAccess: false,
    });
    throw new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new AppError(403, ERROR_CODES.FORBIDDEN, 'Account is deactivated. Contact an administrator.');
  }

  const role = await Role.findById(user.roleId);
  if (!role || !role.isActive) {
    throw new AppError(403, ERROR_CODES.FORBIDDEN, 'Assigned role is missing or inactive.');
  }

  user.lastLoginAt = new Date();
  await user.save();

  await AuditLog.create({
    actorUserId: user._id,
    action: 'AUTH_LOGIN_SUCCESS',
    module: 'auth',
    entityType: 'User',
    entityId: String(user._id),
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
    requestId: meta.requestId,
    sensitiveAccess: false,
  });

  const tokens = signTokens(user, role);
  return { ...tokens, user: buildPublicUser(user, role) };
}

export async function refreshSession(refreshToken: string) {
  let decoded: RefreshTokenPayload;
  try {
    decoded = jwt.verify(refreshToken, env.REFRESH_TOKEN_SECRET) as RefreshTokenPayload;
  } catch {
    throw new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Invalid or expired refresh token.');
  }

  if (decoded.type !== 'refresh' || !decoded.sub) {
    throw new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Invalid refresh token.');
  }

  const user = await User.findById(decoded.sub);
  if (!user || !user.isActive || user.sessionVersion !== decoded.sessionVersion) {
    throw new AppError(401, ERROR_CODES.UNAUTHENTICATED, 'Session has been revoked.');
  }

  const role = await Role.findById(user.roleId);
  if (!role || !role.isActive) {
    throw new AppError(403, ERROR_CODES.FORBIDDEN, 'Assigned role is missing or inactive.');
  }

  const tokens = signTokens(user, role);
  return { ...tokens, user: buildPublicUser(user, role) };
}

export async function logoutUser(userId: string, meta: AuditMeta) {
  await User.findByIdAndUpdate(userId, { $inc: { sessionVersion: 1 } });
  await AuditLog.create({
    actorUserId: userId,
    action: 'AUTH_LOGOUT',
    module: 'auth',
    entityType: 'User',
    entityId: userId,
    ipAddress: meta.ipAddress,
    userAgent: meta.userAgent,
    requestId: meta.requestId,
    sensitiveAccess: false,
  });
}
