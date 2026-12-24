import { Router } from 'express';
import { authenticate, requirePermission } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import { idParams } from '../../utils/listQuery';
import { notImplemented } from '../../utils/notImplemented';
import * as controller from './customers.controller';
import { customerListQuery } from './customers.schemas';

/** `/customers` (API_CONTRACT §6). */
export const customersRouter = Router();
customersRouter.use(authenticate);

const canView = requirePermission('customers', 'view');
const byId = validate({ params: idParams });

customersRouter.get('/', canView, validate({ query: customerListQuery }), asyncHandler(controller.list));
customersRouter.post('/', requirePermission('customers', 'create'), notImplemented('Create customer'));
customersRouter.get('/:id', canView, byId, notImplemented('Customer detail'));
customersRouter.patch('/:id', requirePermission('customers', 'edit'), byId, notImplemented('Update customer'));
customersRouter.get(
  '/:id/statement',
  canView,
  requirePermission('invoices', 'view'),
  byId,
  notImplemented('Customer statement'),
);
customersRouter.get('/:id/projects', canView, byId, notImplemented('Customer projects'));
