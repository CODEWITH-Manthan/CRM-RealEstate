import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import { auditContext } from '../../utils/audit';
import { validatedQuery, type ListQuery } from '../../utils/listQuery';
import type { CreateCustomerBody, UpdateCustomerBody } from './customers.schemas';
import * as customers from './customers.service';

const id = (req: Request) => req.params.id as string;

export async function list(req: Request, res: Response): Promise<void> {
  const query = validatedQuery<ListQuery & { status?: 'active' | 'inactive' }>(req);
  const { items, meta } = await customers.listCustomers(req.user!, query);
  sendSuccess(res, items, 'Customers fetched', 200, meta);
}

export async function create(req: Request, res: Response): Promise<void> {
  const customer = await customers.createCustomer(req.user!, req.body as CreateCustomerBody, auditContext(req));
  sendSuccess(res, customer, 'Customer created', 201);
}

export async function detail(req: Request, res: Response): Promise<void> {
  sendSuccess(res, await customers.getCustomerDetail(req.user!, id(req)), 'Customer fetched');
}

export async function update(req: Request, res: Response): Promise<void> {
  const customer = await customers.updateCustomer(req.user!, id(req), req.body as UpdateCustomerBody, auditContext(req));
  sendSuccess(res, customer, 'Customer updated');
}

export async function projects(req: Request, res: Response): Promise<void> {
  sendSuccess(res, await customers.listCustomerProjects(req.user!, id(req)), 'Customer projects fetched');
}
