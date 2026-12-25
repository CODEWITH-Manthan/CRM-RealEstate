import fs from 'node:fs';
import path from 'node:path';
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
  // Behind Render's proxy: use the client's real IP for rate limits and audit logs.
  app.set('trust proxy', env.TRUST_PROXY);
  app.use(requestIdMiddleware);
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          // The frontend loads its fonts from Google Fonts (client/index.html).
          'style-src': ["'self'", 'https://fonts.googleapis.com'],
          'font-src': ["'self'", 'https://fonts.gstatic.com'],
        },
      },
    }),
  );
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
  app.use(env.API_PREFIX, notFoundHandler);

  // Serve the built React app; unknown non-API paths return index.html for client-side routing.
  const clientDir = env.CLIENT_DIST_DIR ? path.resolve(env.CLIENT_DIST_DIR) : undefined;
  if (clientDir && fs.existsSync(path.join(clientDir, 'index.html'))) {
    app.use(express.static(clientDir, { index: false, maxAge: '1h' }));
    app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(path.join(clientDir, 'index.html')));
  }
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
