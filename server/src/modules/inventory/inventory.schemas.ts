import { listQuerySchema } from '../../utils/listQuery';

export const stockBalanceListQuery = listQuerySchema(['updatedAt', 'createdAt', 'quantityAvailableMilli'] as const);
