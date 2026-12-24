import { buildScopeFilter, type AuthenticatedUser } from '../../middleware/auth';
import { Customer } from '../../models';
import { paginate, type ListQuery } from '../../utils/listQuery';

export function customerScope(user: AuthenticatedUser) {
  return buildScopeFilter(user, { ownerField: 'createdBy' });
}

export function listCustomers(user: AuthenticatedUser, query: ListQuery) {
  return paginate(Customer, customerScope(user), query, {
    searchFields: ['name', 'customerCode', 'phone', 'email'],
  });
}
