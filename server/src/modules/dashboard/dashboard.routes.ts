import { Router } from 'express';
import { authenticate, requirePermission } from '../../middleware/auth';
import { notImplemented } from '../../utils/notImplemented';

/** `/dashboard` (API_CONTRACT §3). Controller/service arrive with the aggregations (step 6). */
export const dashboardRouter = Router();
dashboardRouter.use(authenticate, requirePermission('dashboard', 'view'));

dashboardRouter.get('/owner', notImplemented('Owner dashboard'));
for (const board of ['sales', 'finance', 'projects', 'procurement']) {
  dashboardRouter.get(`/${board}`, notImplemented(`${board} dashboard`, 'deferred'));
}
