import { Router } from 'express';
import { authenticate, buildScopeFilter, requirePermission } from '../../middleware/auth';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { AppError } from '../../utils/AppError';
import { ERROR_CODES, type ModuleCode } from '../../utils/constants';
import { Customer, Lead, Project, Quotation, Invoice, Vendor, FinancialTransaction, JournalEntry, StockBalance } from '../../models';

function createScopedListRouter(
  moduleCode: ModuleCode,
  model: {
    find: (filter: Record<string, unknown>) => {
      sort: (s: Record<string, 1 | -1>) => {
        skip: (n: number) => {
          limit: (n: number) => {
            lean: () => Promise<unknown[]>;
          };
        };
      };
    };
    countDocuments: (filter: Record<string, unknown>) => Promise<number>;
  },
  resourceLabel: string,
  scopeOptions: { ownerField?: string; departmentField?: string; projectField?: string } = {},
) {
  const router = Router();

  router.get(
    '/',
    authenticate,
    requirePermission(moduleCode, 'view'),
    asyncHandler(async (req, res) => {
      const page = Math.max(1, Number(req.query.page ?? 1));
      const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 20)));
      const skip = (page - 1) * limit;
      const scopeFilter = buildScopeFilter(req.user!, scopeOptions);

      const [items, total] = await Promise.all([
        model.find(scopeFilter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
        model.countDocuments(scopeFilter),
      ]);

      sendSuccess(res, items, `${resourceLabel} fetched`, 200, {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      });
    }),
  );

  router.all('/*', authenticate, (_req, _res, next) => {
    next(
      new AppError(
        501,
        ERROR_CODES.INTEGRATION_ERROR,
        `${resourceLabel} write workflows are scaffolded and awaiting accountant/business rule sign-off.`,
      ),
    );
  });

  return router;
}

export const leadsRouter = createScopedListRouter('leads', Lead, 'Leads', {
  ownerField: 'ownerId',
  departmentField: 'departmentId',
});
export const customersRouter = createScopedListRouter('customers', Customer, 'Customers', {
  ownerField: 'createdBy',
});
export const quotationsRouter = createScopedListRouter('quotations', Quotation, 'Quotations', {
  ownerField: 'createdBy',
  projectField: 'projectId',
});
export const invoicesRouter = createScopedListRouter('invoices', Invoice, 'Invoices', {
  ownerField: 'createdBy',
  projectField: 'projectId',
});
export const projectsRouter = createScopedListRouter('projects', Project, 'Projects', {
  ownerField: 'projectManagerId',
  projectField: '_id',
});
export const vendorsRouter = createScopedListRouter('procurement', Vendor, 'Vendors');
export const transactionsRouter = createScopedListRouter('accounting', FinancialTransaction, 'Transactions', {
  ownerField: 'createdBy',
  projectField: 'projectId',
});
export const journalsRouter = createScopedListRouter('accounting', JournalEntry, 'Journal Entries', {
  ownerField: 'createdBy',
  departmentField: 'departmentId',
  projectField: 'projectId',
});
export const inventoryRouter = createScopedListRouter('inventory', StockBalance, 'Stock Balances');

// Payment gateway webhook skeleton — verifies explicit config and never marks payments paid from redirects
export const webhooksRouter = Router();
webhooksRouter.post('/payment-gateway', (_req, _res, next) => {
  next(
    new AppError(
      501,
      ERROR_CODES.INTEGRATION_ERROR,
      'Payment gateway provider and webhook signature secret are not yet configured.',
    ),
  );
});
webhooksRouter.post('/whatsapp', (_req, _res, next) => {
  next(
    new AppError(
      501,
      ERROR_CODES.INTEGRATION_ERROR,
      'WhatsApp Business Cloud API adapter is not yet configured.',
    ),
  );
});
webhooksRouter.post('/instagram', (_req, _res, next) => {
  next(
    new AppError(
      501,
      ERROR_CODES.INTEGRATION_ERROR,
      'Instagram Meta Graph API adapter is not yet configured.',
    ),
  );
});
