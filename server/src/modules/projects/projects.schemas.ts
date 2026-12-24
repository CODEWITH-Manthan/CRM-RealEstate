import { z } from 'zod';
import { listQuerySchema, objectId } from '../../utils/listQuery';

export const projectListQuery = listQuerySchema(['createdAt', 'updatedAt', 'name', 'startDate', 'expectedEndDate'] as const);

export const milestoneParams = z.object({ id: objectId, milestoneId: objectId });
