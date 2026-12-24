import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import { validatedQuery, type ListQuery } from '../../utils/listQuery';
import { listJournals, listTransactions } from './finance.service';

export async function transactions(req: Request, res: Response): Promise<void> {
  const { items, meta } = await listTransactions(req.user!, validatedQuery<ListQuery>(req));
  sendSuccess(res, items, 'Transactions fetched', 200, meta);
}

export async function journals(req: Request, res: Response): Promise<void> {
  const { items, meta } = await listJournals(req.user!, validatedQuery<ListQuery>(req));
  sendSuccess(res, items, 'Journal entries fetched', 200, meta);
}
