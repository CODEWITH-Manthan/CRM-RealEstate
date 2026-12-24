import { buildScopeFilter, type AuthenticatedUser } from '../../middleware/auth';
import { StockBalance } from '../../models';
import { paginate, type ListQuery } from '../../utils/listQuery';

/** Stock has no owner field yet: visible to ALL-scope users only (deny by default). */
export function listStockBalances(user: AuthenticatedUser, query: ListQuery) {
  return paginate(StockBalance, buildScopeFilter(user), query);
}
