import { Router } from 'express';
import { authenticate, requirePermission } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import { idParams } from '../../utils/listQuery';
import { notImplemented } from '../../utils/notImplemented';
import * as controller from './vendors.controller';
import { vendorListQuery } from './vendors.schemas';

/** `/vendors` (API_CONTRACT §12; read-only in the prototype). */
export const vendorsRouter = Router();
vendorsRouter.use(authenticate);

const canView = requirePermission('procurement', 'view');
const canEdit = requirePermission('procurement', 'edit');
const byId = validate({ params: idParams });

vendorsRouter.get('/', canView, validate({ query: vendorListQuery }), asyncHandler(controller.list));
vendorsRouter.post('/', canEdit, notImplemented('Create vendor', 'deferred'));
vendorsRouter.get('/:id', canView, byId, notImplemented('Vendor detail'));
vendorsRouter.patch('/:id', canEdit, byId, notImplemented('Update vendor', 'deferred'));
vendorsRouter.get('/:id/statement', canView, byId, notImplemented('Vendor statement', 'deferred'));
