import { buildScopeFilter, type AuthenticatedUser } from '../../middleware/auth';
import { FinancialTransaction, JournalEntry } from '../../models';
import { paginate, type ListQuery } from '../../utils/listQuery';

export function listTransactions(user: AuthenticatedUser, query: ListQuery) {
  return paginate(
    FinancialTransaction,
    buildScopeFilter(user, { ownerField: 'createdBy', projectField: 'projectId' }),
    query,
    { searchFields: ['transactionNumber', 'bankReference', 'gatewayReference'], dateField: 'transactionDate' },
  );
}

export function listJournals(user: AuthenticatedUser, query: ListQuery) {
  return paginate(
    JournalEntry,
    buildScopeFilter(user, { ownerField: 'createdBy', departmentField: 'departmentId', projectField: 'projectId' }),
    query,
    { searchFields: ['entryNumber', 'description'], dateField: 'entryDate' },
  );
}
