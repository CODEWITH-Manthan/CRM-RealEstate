import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import { validatedQuery, type ListQuery } from '../../utils/listQuery';
import { listCustomers } from './customers.service';

export async function list(req: Request, res: Response): Promise<void> {
  const { items, meta } = await listCustomers(req.user!, validatedQuery<ListQuery>(req));
  sendSuccess(res, items, 'Customers fetched', 200, meta);
}
