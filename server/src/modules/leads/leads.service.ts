import { buildScopeFilter, type AuthenticatedUser } from '../../middleware/auth';
import { Lead } from '../../models';
import { paginate, type ListQuery } from '../../utils/listQuery';

/** Sales executives see their own leads; managers see their department (data scope). */
export function leadScope(user: AuthenticatedUser) {
  return buildScopeFilter(user, { ownerField: 'ownerId', departmentField: 'departmentId' });
}

export function listLeads(user: AuthenticatedUser, query: ListQuery) {
  return paginate(Lead, leadScope(user), query, {
    searchFields: ['name', 'leadCode', 'phone', 'email'],
  });
}
