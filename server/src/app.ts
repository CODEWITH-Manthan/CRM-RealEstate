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
import {
  customersRouter,
  inventoryRouter,
  invoicesRouter,
  journalsRouter,
  leadsRouter,
  projectsRouter,
  quotationsRouter,
  transactionsRouter,
  vendorsRouter,
  webhooksRouter,
} from './modules/domain/domain.routes';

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
  api.use('/leads', leadsRouter);
  api.use('/customers', customersRouter);
  api.use('/quotations', quotationsRouter);
  api.use('/invoices', invoicesRouter);
  api.use('/projects', projectsRouter);
  api.use('/vendors', vendorsRouter);
  api.use('/inventory', inventoryRouter);
  api.use('/finance/transactions', transactionsRouter);
  api.use('/finance/journals', journalsRouter);
  api.use('/webhooks', webhooksRouter);

  app.use(env.API_PREFIX, api);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
