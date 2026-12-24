import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import { validatedQuery, type ListQuery } from '../../utils/listQuery';
import { listQuotations } from './quotations.service';

export async function list(req: Request, res: Response): Promise<void> {
  const { items, meta } = await listQuotations(req.user!, validatedQuery<ListQuery>(req));
  sendSuccess(res, items, 'Quotations fetched', 200, meta);
}
