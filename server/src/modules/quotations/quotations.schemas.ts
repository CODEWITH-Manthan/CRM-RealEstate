import { listQuerySchema } from '../../utils/listQuery';

export const quotationListQuery = listQuerySchema(['createdAt', 'updatedAt', 'validUntil', 'quotationNumber'] as const);
