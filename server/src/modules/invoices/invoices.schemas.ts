import { listQuerySchema } from '../../utils/listQuery';

export const invoiceListQuery = listQuerySchema(
  ['createdAt', 'issueDate', 'dueDate', 'grandTotalPaise', 'balanceDuePaise'] as const,
);
