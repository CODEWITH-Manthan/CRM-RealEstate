import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import { validatedQuery, type ListQuery } from '../../utils/listQuery';
import { listStockBalances } from './inventory.service';

export async function stockBalances(req: Request, res: Response): Promise<void> {
  const { items, meta } = await listStockBalances(req.user!, validatedQuery<ListQuery>(req));
  sendSuccess(res, items, 'Stock balances fetched', 200, meta);
}
