import { Router } from 'express';
import { authenticate, requirePermission } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import { idParams } from '../../utils/listQuery';
import { notImplemented } from '../../utils/notImplemented';
import * as controller from './invoices.controller';
import { invoiceListQuery } from './invoices.schemas';

/** `/invoices` (API_CONTRACT §9). */
export const invoicesRouter = Router();
invoicesRouter.use(authenticate);

const canView = requirePermission('invoices', 'view');
const canEdit = requirePermission('invoices', 'edit');
const canApprove = requirePermission('invoices', 'approve');
const byId = validate({ params: idParams });

invoicesRouter.get('/', canView, validate({ query: invoiceListQuery }), asyncHandler(controller.list));
invoicesRouter.get('/summary', canView, notImplemented('Invoice summary'));
invoicesRouter.get('/numbering-preview', canView, notImplemented('Invoice numbering preview'));
invoicesRouter.post('/', requirePermission('invoices', 'create'), notImplemented('Create draft invoice'));
invoicesRouter.get('/:id', canView, byId, notImplemented('Invoice detail'));
invoicesRouter.patch('/:id', canEdit, byId, notImplemented('Update draft invoice'));
invoicesRouter.post('/:id/approve', canApprove, byId, notImplemented('Issue invoice'));
invoicesRouter.post('/:id/send', canEdit, byId, notImplemented('Send invoice'));
invoicesRouter.post('/:id/cancel', canApprove, byId, notImplemented('Cancel invoice'));
invoicesRouter.post(
  '/:id/record-payment',
  requirePermission('payments', 'create'),
  byId,
  notImplemented('Record offline payment'),
);
invoicesRouter.get('/:id/pdf', canView, byId, notImplemented('Invoice PDF', 'deferred'));
