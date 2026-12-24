import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import { validatedQuery, type ListQuery } from '../../utils/listQuery';
import { listLeads } from './leads.service';

export async function list(req: Request, res: Response): Promise<void> {
  const { items, meta } = await listLeads(req.user!, validatedQuery<ListQuery>(req));
  sendSuccess(res, items, 'Leads fetched', 200, meta);
}
