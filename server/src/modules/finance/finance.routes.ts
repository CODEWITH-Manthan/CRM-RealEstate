import { Router } from 'express';
import { authenticate, requireAnyPermission, requirePermission } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import { idParams } from '../../utils/listQuery';
import { notImplemented } from '../../utils/notImplemented';
import * as controller from './finance.controller';
import { journalListQuery, transactionListQuery } from './finance.schemas';

/** `/finance` (API_CONTRACT §10). */
export const financeRouter = Router();
financeRouter.use(authenticate);

const canViewAccounts = requirePermission('accounting', 'view');
const canViewTransactions = requireAnyPermission([
  ['accounting', 'view'],
  ['payments', 'view'],
]);
const canApprovePayments = requirePermission('payments', 'approve');
const canApproveJournals = requirePermission('accounting', 'approve');
const byId = validate({ params: idParams });

financeRouter.get('/summary', canViewAccounts, notImplemented('Finance summary'));

// Transactions (maker-checker approval for offline receipts).
financeRouter.get(
  '/transactions',
  canViewTransactions,
  validate({ query: transactionListQuery }),
  asyncHandler(controller.transactions),
);
financeRouter.get('/transactions/:id', canViewTransactions, byId, notImplemented('Transaction detail'));
financeRouter.post('/transactions/:id/approve', canApprovePayments, byId, notImplemented('Approve transaction'));
financeRouter.post('/transactions/:id/reject', canApprovePayments, byId, notImplemented('Reject transaction'));

financeRouter.post('/expenses', requirePermission('expenses', 'create'), notImplemented('Record expense'));
financeRouter.get('/chart-of-accounts', canViewAccounts, notImplemented('Chart of accounts'));
financeRouter.get(
  '/cost-heads',
  requireAnyPermission([
    ['accounting', 'view'],
    ['expenses', 'create'],
  ]),
  notImplemented('Cost heads'),
);
financeRouter.get('/ledger', canViewAccounts, notImplemented('Account ledger'));

// Journals (manual journals: create → pending approval → approve/reject; reverse with reason).
financeRouter.get('/journals', canViewAccounts, validate({ query: journalListQuery }), asyncHandler(controller.journals));
financeRouter.get('/journals/:id', canViewAccounts, byId, notImplemented('Journal detail'));
financeRouter.post('/journals', requirePermission('accounting', 'create'), notImplemented('Create manual journal'));
financeRouter.post('/journals/:id/approve', canApproveJournals, byId, notImplemented('Approve journal'));
financeRouter.post('/journals/:id/reject', canApproveJournals, byId, notImplemented('Reject journal'));
financeRouter.post('/journals/:id/reverse', canApproveJournals, byId, notImplemented('Reverse journal'));

// Reports.
financeRouter.get('/receivables', canViewAccounts, notImplemented('Receivables ageing'));
financeRouter.get('/reports/trial-balance', canViewAccounts, notImplemented('Trial balance'));
financeRouter.get('/reports/project-profitability', canViewAccounts, notImplemented('Project profitability'));

// Deferred in the prototype.
financeRouter.get('/payables', canViewAccounts, notImplemented('Payables', 'deferred'));
financeRouter.post('/receipts', requirePermission('payments', 'create'), notImplemented('Unapplied receipts', 'deferred'));
financeRouter.post('/payments', requirePermission('payments', 'create'), notImplemented('Vendor payments', 'deferred'));
for (const report of ['profit-loss', 'balance-sheet', 'cash-flow']) {
  financeRouter.get(`/reports/${report}`, canViewAccounts, notImplemented(`Report ${report}`, 'deferred'));
}
financeRouter.post(
  '/bank-statements/import',
  requirePermission('accounting', 'edit'),
  notImplemented('Bank statement import', 'deferred'),
);
financeRouter.post(
  '/reconciliation/match',
  requirePermission('accounting', 'edit'),
  notImplemented('Bank reconciliation', 'deferred'),
);
