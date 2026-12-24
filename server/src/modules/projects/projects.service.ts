import { buildScopeFilter, type AuthenticatedUser } from '../../middleware/auth';
import { Project } from '../../models';
import { paginate, type ListQuery } from '../../utils/listQuery';

/** Project managers see their projects; site users see assigned projects (data scope). */
export function projectScope(user: AuthenticatedUser) {
  return buildScopeFilter(user, { ownerField: 'projectManagerId', projectField: '_id' });
}

export function listProjects(user: AuthenticatedUser, query: ListQuery) {
  return paginate(Project, projectScope(user), query, {
    searchFields: ['projectCode', 'name'],
  });
}
