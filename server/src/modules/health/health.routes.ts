import { Router } from 'express';
import { getDatabaseStatus } from '../../config/db';
import { sendSuccess } from '../../utils/apiResponse';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  sendSuccess(
    res,
    {
      service: 'buildcore-crm-erp-api',
      status: 'ok',
      database: getDatabaseStatus(),
      timestamp: new Date().toISOString(),
    },
    'API is healthy',
  );
});
