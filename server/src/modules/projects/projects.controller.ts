import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import { validatedQuery, type ListQuery } from '../../utils/listQuery';
import { listProjects } from './projects.service';

export async function list(req: Request, res: Response): Promise<void> {
  const { items, meta } = await listProjects(req.user!, validatedQuery<ListQuery>(req));
  sendSuccess(res, items, 'Projects fetched', 200, meta);
}
