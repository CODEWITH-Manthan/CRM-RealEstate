import { buildScopeFilter, type AuthenticatedUser } from '../../middleware/auth';
import { Invoice } from '../../models';
import { paginate, type ListQuery } from '../../utils/listQuery';

export function invoiceScope(user: AuthenticatedUser) {
  return buildScopeFilter(user, { ownerField: 'createdBy', projectField: 'projectId' });
}

/** from/to filter on issueDate, so drafts (no issue date yet) drop out of a date-range query. */
export function listInvoices(user: AuthenticatedUser, query: ListQuery) {
  return paginate(Invoice, invoiceScope(user), query, {
    searchFields: ['invoiceNumber', 'partySnapshot.name'],
    dateField: 'issueDate',
  });
}
