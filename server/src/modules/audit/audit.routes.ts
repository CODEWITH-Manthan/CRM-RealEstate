import { Router } from 'express';
import { authenticate, requirePermission } from '../../middleware/auth';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { AuditLog } from '../../models';

export const auditRouter = Router();

// Strictly read-only: NO POST, PUT, PATCH, or DELETE routes for audit logs (AGENTS.md §7).
auditRouter.get(
  '/',
  authenticate,
  requirePermission('audit', 'view'),
  asyncHandler(async (req, res) => {
    const page = Math.max(1, Number(req.query.page ?? 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 20)));
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      AuditLog.find().sort({ timestamp: -1 }).skip(skip).limit(limit).lean(),
      AuditLog.countDocuments(),
    ]);

    sendSuccess(res, items, 'Audit logs fetched', 200, {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    });
  }),
);
