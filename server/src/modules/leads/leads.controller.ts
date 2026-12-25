import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse';
import { auditContext } from '../../utils/audit';
import { validatedQuery, type ListQuery } from '../../utils/listQuery';
import * as followUps from './followUps.service';
import type {
  AssignLeadBody,
  ChangeStageBody,
  CompleteFollowUpBody,
  ConvertLeadBody,
  CreateActivityBody,
  CreateFollowUpBody,
  CreateLeadBody,
  FollowUpListQuery,
  LeadListQuery,
  UpdateLeadBody,
} from './leads.schemas';
import * as leads from './leads.service';
import { listAssignees } from '../users/userLookup';

const id = (req: Request) => req.params.id as string;

export async function list(req: Request, res: Response): Promise<void> {
  const { items, meta } = await leads.listLeads(req.user!, validatedQuery<LeadListQuery>(req));
  sendSuccess(res, items, 'Leads fetched', 200, meta);
}

export async function assignees(req: Request, res: Response): Promise<void> {
  sendSuccess(res, await listAssignees(req.user!, 'leads', ['create', 'edit']), 'Assignable users fetched');
}

export async function create(req: Request, res: Response): Promise<void> {
  const lead = await leads.createLead(req.user!, req.body as CreateLeadBody, auditContext(req));
  sendSuccess(res, lead, 'Lead created', 201);
}

export async function detail(req: Request, res: Response): Promise<void> {
  sendSuccess(res, await leads.getLeadDetail(req.user!, id(req)), 'Lead fetched');
}

export async function update(req: Request, res: Response): Promise<void> {
  const lead = await leads.updateLead(req.user!, id(req), req.body as UpdateLeadBody, auditContext(req));
  sendSuccess(res, lead, 'Lead updated');
}

export async function changeStage(req: Request, res: Response): Promise<void> {
  const lead = await leads.changeLeadStage(req.user!, id(req), req.body as ChangeStageBody, auditContext(req));
  sendSuccess(res, lead, 'Lead stage updated');
}

export async function assign(req: Request, res: Response): Promise<void> {
  const lead = await leads.assignLead(req.user!, id(req), req.body as AssignLeadBody, auditContext(req));
  sendSuccess(res, lead, 'Lead assigned');
}

export async function activities(req: Request, res: Response): Promise<void> {
  const { items, meta } = await leads.listLeadActivities(req.user!, id(req), validatedQuery<ListQuery>(req));
  sendSuccess(res, items, 'Lead activities fetched', 200, meta);
}

export async function addActivity(req: Request, res: Response): Promise<void> {
  const activity = await leads.addLeadActivity(req.user!, id(req), req.body as CreateActivityBody);
  sendSuccess(res, activity, 'Activity added', 201);
}

export async function convert(req: Request, res: Response): Promise<void> {
  const { created, ...result } = await leads.convertLead(req.user!, id(req), req.body as ConvertLeadBody, auditContext(req));
  sendSuccess(res, result, created ? 'Lead converted to customer' : 'Lead was already converted', created ? 201 : 200);
}

export async function scheduleFollowUp(req: Request, res: Response): Promise<void> {
  const followUp = await followUps.createFollowUp(req.user!, id(req), req.body as CreateFollowUpBody);
  sendSuccess(res, followUp, 'Follow-up scheduled', 201);
}

export async function scheduleSiteVisit(req: Request, res: Response): Promise<void> {
  const body = { ...(req.body as Omit<CreateFollowUpBody, 'type'>), type: 'site_visit' as const };
  sendSuccess(res, await followUps.createFollowUp(req.user!, id(req), body), 'Site visit scheduled', 201);
}

export async function listFollowUps(req: Request, res: Response): Promise<void> {
  const { items, meta } = await followUps.listFollowUps(req.user!, validatedQuery<FollowUpListQuery>(req));
  sendSuccess(res, items, 'Follow-ups fetched', 200, meta);
}

export async function completeFollowUp(req: Request, res: Response): Promise<void> {
  const followUp = await followUps.completeFollowUp(req.user!, id(req), req.body as CompleteFollowUpBody);
  sendSuccess(res, followUp, 'Follow-up completed');
}
