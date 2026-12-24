import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import pinoHttp from 'pino-http';
import { env } from './config/env';
import { logger } from './config/logger';
import { requestIdMiddleware } from './middleware/requestId';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { healthRouter } from './modules/health/health.routes';
import { authRouter } from './modules/auth/auth.routes';
import { rolesRouter, usersRouter } from './modules/users/users.routes';
import { auditRouter } from './modules/audit/audit.routes';
import { dashboardRouter } from './modules/dashboard/dashboard.routes';
import { followUpsRouter, leadSourcesRouter, leadsRouter } from './modules/leads/leads.routes';
import { customersRouter } from './modules/customers/customers.routes';
import { quotationsRouter } from './modules/quotations/quotations.routes';
import { projectsRouter } from './modules/projects/projects.routes';
import { invoicesRouter } from './modules/invoices/invoices.routes';
import { financeRouter } from './modules/finance/finance.routes';
import { paymentsRouter } from './modules/payments/payments.routes';
import { inventoryRouter } from './modules/inventory/inventory.routes';
import { vendorsRouter } from './modules/vendors/vendors.routes';
import { webhooksRouter } from './modules/webhooks/webhooks.routes';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(requestIdMiddleware);
  app.use(helmet());
  app.use(
    cors({
      origin: env.FRONTEND_URL,
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  app.use(pinoHttp({ logger }));

  const authRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      code: 'RATE_LIMITED',
      message: 'Too many authentication attempts. Please try again later.',
      errors: [],
    },
  });

  const api = express.Router();
  api.use('/health', healthRouter);
  api.use('/auth', authRateLimiter, authRouter);
  api.use('/users', usersRouter);
  api.use('/roles', rolesRouter);
  api.use('/audit-logs', auditRouter);
  api.use('/dashboard', dashboardRouter);
  api.use('/leads', leadsRouter);
  api.use('/follow-ups', followUpsRouter);
  api.use('/lead-sources', leadSourcesRouter);
  api.use('/customers', customersRouter);
  api.use('/quotations', quotationsRouter);
  api.use('/projects', projectsRouter);
  api.use('/invoices', invoicesRouter);
  api.use('/finance', financeRouter);
  api.use('/payments', paymentsRouter);
  api.use('/inventory', inventoryRouter);
  api.use('/vendors', vendorsRouter);
  api.use('/webhooks', webhooksRouter);

  app.use(env.API_PREFIX, api);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
