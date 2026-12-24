import { Router } from 'express';
import { authenticate, requireAnyPermission, requirePermission } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import { notImplemented } from '../../utils/notImplemented';
import * as controller from './inventory.controller';
import { stockBalanceListQuery } from './inventory.schemas';

/** `/inventory` (API_CONTRACT §12; read-only in the prototype). */
export const inventoryRouter = Router();
inventoryRouter.use(authenticate);

const canView = requirePermission('inventory', 'view');
const canEdit = requirePermission('inventory', 'edit');

// Item picker is also used by the quotation builder.
inventoryRouter.get(
  '/items',
  requireAnyPermission([
    ['inventory', 'view'],
    ['quotations', 'view'],
  ]),
  notImplemented('Item list'),
);
inventoryRouter.get('/stores', canView, notImplemented('Store list'));
// Moved from `GET /inventory` (contract §12).
inventoryRouter.get(
  '/stock-balances',
  canView,
  validate({ query: stockBalanceListQuery }),
  asyncHandler(controller.stockBalances),
);
inventoryRouter.get('/movements', canView, notImplemented('Stock movements'));
inventoryRouter.get('/low-stock', canView, notImplemented('Low stock'));

// Deferred in the prototype.
for (const path of ['/items', '/stock-in', '/stock-out', '/transfers', '/project-issues', '/returns']) {
  inventoryRouter.post(path, canEdit, notImplemented(`Inventory ${path.slice(1)}`, 'deferred'));
}
inventoryRouter.get('/material-requests', canView, notImplemented('Material requests', 'deferred'));
inventoryRouter.post(
  '/material-requests',
  requirePermission('projects', 'edit'),
  notImplemented('Material requests', 'deferred'),
);
