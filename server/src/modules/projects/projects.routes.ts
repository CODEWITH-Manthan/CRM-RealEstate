import { Router } from 'express';
import { authenticate, requirePermission } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import { idParams } from '../../utils/listQuery';
import { notImplemented } from '../../utils/notImplemented';
import * as controller from './projects.controller';
import { milestoneParams, projectListQuery } from './projects.schemas';

/** `/projects` (API_CONTRACT §8). */
export const projectsRouter = Router();
projectsRouter.use(authenticate);

const canView = requirePermission('projects', 'view');
const canEdit = requirePermission('projects', 'edit');
const byId = validate({ params: idParams });

projectsRouter.get('/', canView, validate({ query: projectListQuery }), asyncHandler(controller.list));
projectsRouter.get('/summary', canView, notImplemented('Project summary'));
projectsRouter.post('/', requirePermission('projects', 'create'), notImplemented('Create project'));
projectsRouter.get('/:id', canView, byId, notImplemented('Project detail'));
projectsRouter.patch('/:id', canEdit, byId, notImplemented('Update project'));
projectsRouter.post('/:id/milestones', canEdit, byId, notImplemented('Add milestone'));
projectsRouter.patch(
  '/:id/milestones/:milestoneId',
  canEdit,
  validate({ params: milestoneParams }),
  notImplemented('Update milestone'),
);
projectsRouter.get('/:id/budget-vs-actual', canView, byId, notImplemented('Budget vs actual'));
projectsRouter.post('/:id/expenses', requirePermission('expenses', 'create'), byId, notImplemented('Project expense'));
projectsRouter.post('/:id/documents', canEdit, byId, notImplemented('Project documents', 'deferred'));
projectsRouter.get('/:id/daily-reports', canView, byId, notImplemented('Daily progress reports', 'deferred'));
projectsRouter.post('/:id/daily-reports', canEdit, byId, notImplemented('Daily progress reports', 'deferred'));
