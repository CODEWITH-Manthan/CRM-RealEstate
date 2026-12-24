import { Router } from 'express';
import { authenticate, requirePermission } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import { idParams } from '../../utils/listQuery';
import { notImplemented } from '../../utils/notImplemented';
import * as controller from './leads.controller';
import { leadListQuery } from './leads.schemas';

/** `/leads` (API_CONTRACT §4, plus lead messages from §11). */
export const leadsRouter = Router();
leadsRouter.use(authenticate);

const canView = requirePermission('leads', 'view');
const canEdit = requirePermission('leads', 'edit');
const byId = validate({ params: idParams });

leadsRouter.get('/', canView, validate({ query: leadListQuery }), asyncHandler(controller.list));
leadsRouter.post('/', requirePermission('leads', 'create'), notImplemented('Create lead'));
leadsRouter.get('/:id', canView, byId, notImplemented('Lead detail'));
leadsRouter.patch('/:id', canEdit, byId, notImplemented('Update lead'));
leadsRouter.patch('/:id/stage', canEdit, byId, notImplemented('Change lead stage'));
leadsRouter.post('/:id/assign', requirePermission('leads', 'approve'), byId, notImplemented('Assign lead'));
leadsRouter.get('/:id/activities', canView, byId, notImplemented('Lead activities'));
leadsRouter.post('/:id/activities', canEdit, byId, notImplemented('Add lead activity'));
leadsRouter.post('/:id/follow-ups', canEdit, byId, notImplemented('Schedule follow-up'));
leadsRouter.post('/:id/site-visits', canEdit, byId, notImplemented('Schedule site visit'));
leadsRouter.post(
  '/:id/convert',
  canEdit,
  requirePermission('customers', 'create'),
  byId,
  notImplemented('Convert lead to customer'),
);
leadsRouter.get('/:id/messages', canView, byId, notImplemented('Lead messages'));
leadsRouter.post('/:id/messages', canEdit, byId, notImplemented('Send lead message'));

/** `/follow-ups` (API_CONTRACT §5). */
export const followUpsRouter = Router();
followUpsRouter.use(authenticate);
followUpsRouter.get('/', canView, notImplemented('Follow-up calendar'));
followUpsRouter.patch('/:id/complete', canEdit, byId, notImplemented('Complete follow-up'));

/** `/lead-sources` (API_CONTRACT §4). */
export const leadSourcesRouter = Router();
leadSourcesRouter.use(authenticate);
leadSourcesRouter.get('/analytics', requirePermission('reports', 'view'), notImplemented('Lead source analytics'));
