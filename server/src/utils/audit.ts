import type { Request } from 'express';
import type { ClientSession } from 'mongoose';
import { AuditLog } from '../models';

export interface AuditContext {
  actorId: string;
  ipAddress?: string;
  userAgent?: string;
  requestId?: string;
}

/** Actor and request metadata for audit entries. The actor always comes from the verified token. */
export function auditContext(req: Request): AuditContext {
  return {
    actorId: req.user!.id,
    ipAddress: req.ip,
    userAgent: req.header('user-agent'),
    requestId: req.requestId,
  };
}

export interface AuditEntry {
  action: string;
  module: string;
  entityType: string;
  entityId: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  reason?: string;
}

/** Append-only audit write (AGENTS.md §7). Snapshots must not contain secrets or full identity numbers. */
export async function writeAudit(ctx: AuditContext, entry: AuditEntry, session?: ClientSession): Promise<void> {
  await AuditLog.create(
    [
      {
        actorUserId: ctx.actorId,
        action: entry.action,
        module: entry.module,
        entityType: entry.entityType,
        entityId: entry.entityId,
        beforeSnapshot: entry.before,
        afterSnapshot: entry.after,
        reason: entry.reason,
        ipAddress: ctx.ipAddress,
        userAgent: ctx.userAgent,
        requestId: ctx.requestId,
        sensitiveAccess: false,
      },
    ],
    { session },
  );
}
