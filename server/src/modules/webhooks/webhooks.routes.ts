import { Router } from 'express';
import { notImplemented } from '../../utils/notImplemented';

/**
 * `/webhooks` (API_CONTRACT §11). No JWT: providers authenticate by signature, verified against the
 * raw body when the adapters land (step 7). Never mark a payment paid from a browser redirect.
 */
export const webhooksRouter = Router();

webhooksRouter.post('/payment-gateway', notImplemented('Payment gateway webhook (provider not configured)'));
webhooksRouter.post('/whatsapp', notImplemented('WhatsApp webhook (provider not configured)'));
webhooksRouter.post('/instagram', notImplemented('Instagram webhook', 'deferred'));
webhooksRouter.post('/telephony', notImplemented('Telephony webhook', 'deferred'));
