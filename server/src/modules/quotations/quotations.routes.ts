import { Router } from 'express';
import { authenticate, requirePermission } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import { idParams } from '../../utils/listQuery';
import { notImplemented } from '../../utils/notImplemented';
import * as controller from './quotations.controller';
import { quotationListQuery } from './quotations.schemas';

/** `/quotations` (API_CONTRACT §7). */
export const quotationsRouter = Router();
quotationsRouter.use(authenticate);

const canView = requirePermission('quotations', 'view');
const canEdit = requirePermission('quotations', 'edit');
const canApprove = requirePermission('quotations', 'approve');
const byId = validate({ params: idParams });

// Fixed paths before `/:id`.
quotationsRouter.get('/', canView, validate({ query: quotationListQuery }), asyncHandler(controller.list));
quotationsRouter.get('/summary', canView, notImplemented('Quotation summary'));
quotationsRouter.post('/', requirePermission('quotations', 'create'), notImplemented('Create quotation'));
quotationsRouter.get('/:id', canView, byId, notImplemented('Quotation detail'));
quotationsRouter.patch('/:id', canEdit, byId, notImplemented('Update draft quotation'));
quotationsRouter.post('/:id/versions', canEdit, byId, notImplemented('New quotation revision'));
quotationsRouter.post('/:id/submit-approval', canEdit, byId, notImplemented('Submit quotation for approval'));
quotationsRouter.post('/:id/approve', canApprove, byId, notImplemented('Approve quotation'));
quotationsRouter.post('/:id/send', canEdit, byId, notImplemented('Send quotation'));
quotationsRouter.post('/:id/accept', canApprove, byId, notImplemented('Accept quotation'));
quotationsRouter.post('/:id/reject', canEdit, byId, notImplemented('Reject quotation'));
quotationsRouter.get('/:id/pdf', canView, byId, notImplemented('Quotation PDF', 'deferred'));
