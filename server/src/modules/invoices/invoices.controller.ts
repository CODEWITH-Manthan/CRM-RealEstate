import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import { validatedQuery, type ListQuery } from '../../utils/listQuery';
import { listInvoices } from './invoices.service';

export async function list(req: Request, res: Response): Promise<void> {
  const { items, meta } = await listInvoices(req.user!, validatedQuery<ListQuery>(req));
  sendSuccess(res, items, 'Invoices fetched', 200, meta);
}
