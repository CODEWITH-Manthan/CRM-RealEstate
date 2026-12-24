import { buildScopeFilter, type AuthenticatedUser } from '../../middleware/auth';
import { Quotation } from '../../models';
import { paginate, type ListQuery } from '../../utils/listQuery';

export function quotationScope(user: AuthenticatedUser) {
  return buildScopeFilter(user, { ownerField: 'createdBy', projectField: 'projectId' });
}

/** Restricted fields (internal costs/margins) are `select:false` on the model and stay excluded here. */
export function listQuotations(user: AuthenticatedUser, query: ListQuery) {
  return paginate(Quotation, quotationScope(user), query, {
    searchFields: ['quotationNumber', 'title'],
  });
}
