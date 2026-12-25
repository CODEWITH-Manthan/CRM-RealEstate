import { Router } from 'express';
import { authenticate, requirePermission } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import { idParams } from '../../utils/listQuery';
import { notImplemented } from '../../utils/notImplemented';
import * as controller from './leads.controller';
import {
  activityListQuery,
  assignLeadBody,
  changeStageBody,
  completeFollowUpBody,
  convertLeadBody,
  createActivityBody,
  createFollowUpBody,
  createLeadBody,
  createSiteVisitBody,
  followUpListQuery,
  leadListQuery,
  updateLeadBody,
} from './leads.schemas';

/** `/leads` (API_CONTRACT §4, plus lead messages from §11). */
export const leadsRouter = Router();
leadsRouter.use(authenticate);

const canView = requirePermission('leads', 'view');
const canEdit = requirePermission('leads', 'edit');
const byId = validate({ params: idParams });
const run = asyncHandler;

leadsRouter.get('/', canView, validate({ query: leadListQuery }), run(controller.list));
leadsRouter.post('/', requirePermission('leads', 'create'), validate({ body: createLeadBody }), run(controller.create));
leadsRouter.get('/assignees', requirePermission('leads', 'approve'), run(controller.assignees));
leadsRouter.get('/:id', canView, byId, run(controller.detail));
leadsRouter.patch('/:id', canEdit, byId, validate({ body: updateLeadBody }), run(controller.update));
leadsRouter.patch('/:id/stage', canEdit, byId, validate({ body: changeStageBody }), run(controller.changeStage));
leadsRouter.post(
  '/:id/assign',
  requirePermission('leads', 'approve'),
  byId,
  validate({ body: assignLeadBody }),
  run(controller.assign),
);
leadsRouter.get('/:id/activities', canView, byId, validate({ query: activityListQuery }), run(controller.activities));
leadsRouter.post('/:id/activities', canEdit, byId, validate({ body: createActivityBody }), run(controller.addActivity));
leadsRouter.post(
  '/:id/follow-ups',
  canEdit,
  byId,
  validate({ body: createFollowUpBody }),
  run(controller.scheduleFollowUp),
);
leadsRouter.post(
  '/:id/site-visits',
  canEdit,
  byId,
  validate({ body: createSiteVisitBody }),
  run(controller.scheduleSiteVisit),
);
leadsRouter.post(
  '/:id/convert',
  canEdit,
  requirePermission('customers', 'create'),
  byId,
  validate({ body: convertLeadBody }),
  run(controller.convert),
);
// WhatsApp messages arrive with the mock adapter.
leadsRouter.get('/:id/messages', canView, byId, notImplemented('Lead messages'));
leadsRouter.post('/:id/messages', canEdit, byId, notImplemented('Send lead message'));

/** `/follow-ups` (API_CONTRACT §5). */
export const followUpsRouter = Router();
followUpsRouter.use(authenticate);
followUpsRouter.get('/', canView, validate({ query: followUpListQuery }), run(controller.listFollowUps));
followUpsRouter.patch(
  '/:id/complete',
  canEdit,
  byId,
  validate({ body: completeFollowUpBody }),
  run(controller.completeFollowUp),
);

/** `/lead-sources` (API_CONTRACT §4). Needs quotations; built with the dashboard step. */
export const leadSourcesRouter = Router();
leadSourcesRouter.use(authenticate);
leadSourcesRouter.get('/analytics', requirePermission('reports', 'view'), notImplemented('Lead source analytics'));
