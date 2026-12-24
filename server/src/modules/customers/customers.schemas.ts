import { listQuerySchema } from '../../utils/listQuery';

export const customerListQuery = listQuerySchema(['createdAt', 'updatedAt', 'name', 'customerCode'] as const);
