import { buildScopeFilter, type AuthenticatedUser } from '../../middleware/auth';
import { Vendor } from '../../models';
import { paginate, type ListQuery } from '../../utils/listQuery';

/** Vendors have no owner field yet: visible to ALL-scope users only (deny by default). */
export function listVendors(user: AuthenticatedUser, query: ListQuery) {
  return paginate(Vendor, buildScopeFilter(user), query, {
    searchFields: ['name', 'vendorCode', 'phone', 'email'],
  });
}
