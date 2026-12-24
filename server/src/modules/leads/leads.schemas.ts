import { listQuerySchema } from '../../utils/listQuery';

export const leadListQuery = listQuerySchema(['createdAt', 'updatedAt', 'name', 'stage', 'nextFollowUpAt'] as const);
