import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import { validatedQuery, type ListQuery } from '../../utils/listQuery';
import { listVendors } from './vendors.service';

export async function list(req: Request, res: Response): Promise<void> {
  const { items, meta } = await listVendors(req.user!, validatedQuery<ListQuery>(req));
  sendSuccess(res, items, 'Vendors fetched', 200, meta);
}
