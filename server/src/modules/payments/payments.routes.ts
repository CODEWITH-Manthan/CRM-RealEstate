import { Router } from 'express';
import { authenticate, requirePermission } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { idParams } from '../../utils/listQuery';
import { notImplemented } from '../../utils/notImplemented';

/** `/payments` (API_CONTRACT §11). Controller/service arrive with the gateway flow (steps 6–7). */
export const paymentsRouter = Router();
paymentsRouter.use(authenticate);

const byId = validate({ params: idParams });

paymentsRouter.post('/create-order', requirePermission('payments', 'create'), notImplemented('Create payment order'));
paymentsRouter.get('/settlements', requirePermission('payments', 'view'), notImplemented('Settlements', 'deferred'));
paymentsRouter.post(
  '/settlements/reconcile',
  requirePermission('accounting', 'edit'),
  notImplemented('Settlement reconciliation', 'deferred'),
);
paymentsRouter.get('/:id', requirePermission('payments', 'view'), byId, notImplemented('Payment status'));
paymentsRouter.post('/:id/refund', requirePermission('payments', 'create'), byId, notImplemented('Refund payment'));
