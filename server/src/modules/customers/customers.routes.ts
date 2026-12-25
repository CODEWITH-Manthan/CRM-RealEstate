import { Router } from 'express';
import { authenticate, requirePermission } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import { idParams } from '../../utils/listQuery';
import { notImplemented } from '../../utils/notImplemented';
import * as controller from './customers.controller';
import { createCustomerBody, customerListQuery, updateCustomerBody } from './customers.schemas';

/** `/customers` (API_CONTRACT §6). */
export const customersRouter = Router();
customersRouter.use(authenticate);

const canView = requirePermission('customers', 'view');
const byId = validate({ params: idParams });
const run = asyncHandler;

customersRouter.get('/', canView, validate({ query: customerListQuery }), run(controller.list));
customersRouter.post(
  '/',
  requirePermission('customers', 'create'),
  validate({ body: createCustomerBody }),
  run(controller.create),
);
customersRouter.get('/:id', canView, byId, run(controller.detail));
customersRouter.patch(
  '/:id',
  requirePermission('customers', 'edit'),
  byId,
  validate({ body: updateCustomerBody }),
  run(controller.update),
);
// Needs issued invoices and receipts; built with the invoice step.
customersRouter.get(
  '/:id/statement',
  canView,
  requirePermission('invoices', 'view'),
  byId,
  notImplemented('Customer statement'),
);
customersRouter.get('/:id/projects', canView, byId, run(controller.projects));
