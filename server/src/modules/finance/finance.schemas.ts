import { listQuerySchema } from '../../utils/listQuery';

export const transactionListQuery = listQuerySchema(
  ['transactionDate', 'createdAt', 'amountPaise'] as const,
);
export const journalListQuery = listQuerySchema(['entryDate', 'createdAt'] as const);
