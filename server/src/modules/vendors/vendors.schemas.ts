import { listQuerySchema } from '../../utils/listQuery';

export const vendorListQuery = listQuerySchema(['createdAt', 'updatedAt', 'name', 'vendorCode'] as const);
