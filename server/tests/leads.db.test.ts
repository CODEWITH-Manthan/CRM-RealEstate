import bcrypt from 'bcryptjs';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { env } from '../src/config/env';
import { AuditLog, Customer, Invoice, Lead, LeadActivity, Project, User } from '../src/models';
import { seedAccess } from '../src/seed/seedAccess';
import { seedDemoCrm } from '../src/seed/seedDemoCrm';
import { allocateNumber } from '../src/utils/numbering';
import { DB_HOOK_TIMEOUT_MS, startMemoryDb, stopMemoryDb } from './helpers/memoryDb';

const app = createApp();
const api = env.API_PREFIX;
const PASSWORD = 'test-demo-password';
const tokens: Record<string, string> = {};
const userIds: Record<string, string> = {};

async function loginAs(key: string, email: string): Promise<void> {
  const res = await request(app).post(`${api}/auth/login`).send({ email, password: PASSWORD });
  expect(res.status).toBe(200);
  tokens[key] = res.body.data.accessToken;
  userIds[key] = res.body.data.user.id;
}

const as = (key: string) => ({ Authorization: `Bearer ${tokens[key]}` });
let phoneCounter = 9100000000; // distinct from the demo seed range (90000 000xx)
const nextPhone = () => `+91 ${phoneCounter++}`;

async function createLead(key: string, extra: Record<string, unknown> = {}) {
  const res = await request(app)
    .post(`${api}/leads`)
    .set(as(key))
    .send({ name: 'Test Lead', phone: nextPhone(), source: 'website', ...extra });
  expect(res.status, JSON.stringify(res.body)).toBe(201);
  return res.body.data as { id: string; leadCode: string; owner: { id: string } };
}

beforeAll(async () => {
  await startMemoryDb();
  await seedAccess({ password: PASSWORD, nodeEnv: 'test' });

  // A second sales executive in the same department, to test OWN scope.
  const exec = await User.findOne({ email: 'sales_exec@buildcore.test' }).lean();
  await User.create({
    name: 'Second Exec',
    email: 'sales_exec2@buildcore.test',
    roleId: exec!.roleId,
    departmentId: exec!.departmentId,
    passwordHash: await bcrypt.hash(PASSWORD, 4),
    isActive: true,
  });

  for (const code of ['sales_exec', 'sales_mgr', 'admin_sales', 'accountant', 'site_sup', 'super_admin']) {
    await loginAs(code, `${code}@buildcore.test`);
  }
  await loginAs('sales_exec2', 'sales_exec2@buildcore.test');
}, DB_HOOK_TIMEOUT_MS);

afterAll(async () => {
  await stopMemoryDb();
});

describe('numbering', () => {
  it('allocates unique numbers under concurrency', async () => {
    const spec = { documentType: 'test_seq', prefix: 'T-' };
    const numbers = await Promise.all(Array.from({ length: 20 }, () => allocateNumber(spec)));
    expect(new Set(numbers).size).toBe(20);
    expect(numbers.sort()[0]).toBe('T-0001');
    expect(numbers.sort()[19]).toBe('T-0020');
  });
});

describe('POST /leads', () => {
  it('creates a lead owned by the caller with a code and an audit entry', async () => {
    const lead = await createLead('sales_exec');
    expect(lead.leadCode).toMatch(/^LD-\d{4}$/);
    expect(lead.owner.id).toBe(userIds.sales_exec);
    expect(await AuditLog.countDocuments({ action: 'LEAD_CREATED', entityId: lead.id })).toBe(1);
  });

  it('rejects a duplicate phone (any format) with 409 and the existing code', async () => {
    const first = await createLead('sales_exec', { phone: '98765 43210' });
    const res = await request(app)
      .post(`${api}/leads`)
      .set(as('sales_mgr'))
      .send({ name: 'Again', phone: '+91-9876543210', source: 'phone' });
    expect(res.status).toBe(409);
    expect(res.body.errors[0]).toEqual({ field: 'phone', message: `Duplicate of ${first.leadCode}` });
  });

  it('ignores ownerId from a sales executive', async () => {
    const lead = await createLead('sales_exec', { ownerId: userIds.sales_exec2 });
    expect(lead.owner.id).toBe(userIds.sales_exec);
  });

  it('lets a manager create a lead for someone in their department', async () => {
    const lead = await createLead('sales_mgr', { ownerId: userIds.sales_exec2 });
    expect(lead.owner.id).toBe(userIds.sales_exec2);
  });

  it('rejects unknown fields such as stage', async () => {
    const res = await request(app)
      .post(`${api}/leads`)
      .set(as('sales_exec'))
      .send({ name: 'X', phone: nextPhone(), source: 'website', stage: 'booked' });
    expect(res.status).toBe(400);
  });
});

describe('lead scope', () => {
  it('hides another executiveâ€™s lead (404) but shows it to their manager', async () => {
    const lead = await createLead('sales_exec2');
    expect((await request(app).get(`${api}/leads/${lead.id}`).set(as('sales_exec'))).status).toBe(404);
    expect((await request(app).get(`${api}/leads/${lead.id}`).set(as('sales_mgr'))).status).toBe(200);

    const list = await request(app).get(`${api}/leads?limit=100`).set(as('sales_exec'));
    expect(list.status).toBe(200);
    const ownerIds = new Set(list.body.data.map((l: { owner: { id: string } }) => l.owner.id));
    expect([...ownerIds]).toEqual([userIds.sales_exec]);
  });

  it('denies roles without leads access (403)', async () => {
    expect((await request(app).get(`${api}/leads`).set(as('accountant'))).status).toBe(403);
  });

  it('search cannot widen scope', async () => {
    const other = await createLead('sales_exec2', { name: 'Unique Searchname' });
    const res = await request(app).get(`${api}/leads?search=Unique%20Searchname`).set(as('sales_exec'));
    expect(res.body.data.find((l: { id: string }) => l.id === other.id)).toBeUndefined();
  });
});

describe('lead updates', () => {
  it('requires lostReason for lost and blocks manual booked', async () => {
    const lead = await createLead('sales_exec');
    const url = `${api}/leads/${lead.id}/stage`;
    expect((await request(app).patch(url).set(as('sales_exec')).send({ stage: 'lost' })).status).toBe(400);
    expect((await request(app).patch(url).set(as('sales_exec')).send({ stage: 'booked' })).status).toBe(409);

    const lost = await request(app).patch(url).set(as('sales_exec')).send({ stage: 'lost', lostReason: 'Budget' });
    expect(lost.status).toBe(200);
    expect(lost.body.data.stage).toBe('lost');
    expect(lost.body.data.lostReason).toBe('Budget');

    const reopened = await request(app).patch(url).set(as('sales_exec')).send({ stage: 'contacted' });
    expect(reopened.body.data.lostReason).toBeUndefined();
    expect(await LeadActivity.countDocuments({ leadId: lead.id, type: 'stage_change' })).toBe(2);
  });

  it('allowlists PATCH fields', async () => {
    const lead = await createLead('sales_exec');
    const res = await request(app)
      .patch(`${api}/leads/${lead.id}`)
      .set(as('sales_exec'))
      .send({ ownerId: userIds.sales_exec2 });
    expect(res.status).toBe(400);
    const ok = await request(app).patch(`${api}/leads/${lead.id}`).set(as('sales_exec')).send({ city: 'Pune' });
    expect(ok.body.data.city).toBe('Pune');
  });

  it('assign: executives are forbidden; managers stay in their department', async () => {
    const lead = await createLead('sales_exec');
    const url = `${api}/leads/${lead.id}/assign`;
    expect((await request(app).post(url).set(as('sales_exec')).send({ ownerId: userIds.sales_exec2 })).status).toBe(403);

    // The accountant is in Finance: outside the manager's department, and cannot work leads.
    const outside = await request(app).post(url).set(as('sales_mgr')).send({ ownerId: userIds.accountant });
    expect(outside.status).toBe(400);

    const ok = await request(app).post(url).set(as('sales_mgr')).send({ ownerId: userIds.sales_exec2 });
    expect(ok.status).toBe(200);
    expect(ok.body.data.owner.id).toBe(userIds.sales_exec2);
    expect(await LeadActivity.countDocuments({ leadId: lead.id, type: 'assignment' })).toBe(1);
    // The old owner no longer sees it.
    expect((await request(app).get(`${api}/leads/${lead.id}`).set(as('sales_exec'))).status).toBe(404);
  });

  it('a contact activity updates lastContactedAt', async () => {
    const lead = await createLead('sales_exec');
    const res = await request(app)
      .post(`${api}/leads/${lead.id}/activities`)
      .set(as('sales_exec'))
      .send({ type: 'call', title: 'Discussed budget' });
    expect(res.status).toBe(201);
    expect((await Lead.findById(lead.id).lean())?.lastContactedAt).toBeInstanceOf(Date);
    const list = await request(app).get(`${api}/leads/${lead.id}/activities`).set(as('sales_exec'));
    expect(list.body.data).toHaveLength(1);
  });
});

describe('follow-ups', () => {
  it('derives statuses and keeps nextFollowUpAt on the earliest open one', async () => {
    const lead = await createLead('sales_exec');
    const url = `${api}/leads/${lead.id}/follow-ups`;
    const inTwoDays = new Date(Date.now() + 2 * 86_400_000).toISOString();
    const anHourAgo = new Date(Date.now() - 3_600_000).toISOString();

    const later = await request(app).post(url).set(as('sales_exec')).send({ type: 'follow_up_call', dueAt: inTwoDays });
    expect(later.status).toBe(201);
    expect(later.body.data.status).toBe('scheduled');
    const overdue = await request(app).post(url).set(as('sales_exec')).send({ type: 'follow_up_call', dueAt: anHourAgo });
    expect(overdue.body.data.status).toBe('overdue');
    expect((await Lead.findById(lead.id).lean())?.nextFollowUpAt?.toISOString()).toBe(anHourAgo);

    const done = await request(app)
      .patch(`${api}/follow-ups/${overdue.body.data.id}/complete`)
      .set(as('sales_exec'))
      .send({ outcome: 'Spoke to client' });
    expect(done.status).toBe(200);
    expect(done.body.data.status).toBe('completed');
    expect((await Lead.findById(lead.id).lean())?.nextFollowUpAt?.toISOString()).toBe(inTwoDays);

    const again = await request(app).patch(`${api}/follow-ups/${overdue.body.data.id}/complete`).set(as('sales_exec')).send({});
    expect(again.status).toBe(409);

    const visit = await request(app)
      .post(`${api}/leads/${lead.id}/site-visits`)
      .set(as('sales_exec'))
      .send({ dueAt: inTwoDays });
    expect(visit.body.data.type).toBe('site_visit');

    const open = await request(app).get(`${api}/follow-ups?status=scheduled&limit=100`).set(as('sales_exec'));
    const ids = open.body.data.map((f: { id: string }) => f.id);
    expect(ids).toContain(later.body.data.id);
    expect(ids).not.toContain(overdue.body.data.id);
  });

  it('an executive cannot schedule for someone else or see their calendar', async () => {
    const lead = await createLead('sales_exec2');
    const scheduled = await request(app)
      .post(`${api}/leads/${lead.id}/follow-ups`)
      .set(as('sales_exec2'))
      .send({ type: 'follow_up_call', dueAt: new Date(Date.now() + 86_400_000).toISOString() });
    expect(scheduled.status).toBe(201);

    const forOther = await request(app)
      .post(`${api}/leads/${lead.id}/follow-ups`)
      .set(as('sales_exec2'))
      .send({ type: 'follow_up_call', dueAt: new Date().toISOString(), assignedTo: userIds.sales_exec });
    expect(forOther.status).toBe(403);

    const mine = await request(app).get(`${api}/follow-ups?limit=100`).set(as('sales_exec'));
    expect(mine.body.data.map((f: { id: string }) => f.id)).not.toContain(scheduled.body.data.id);
    const complete = await request(app).patch(`${api}/follow-ups/${scheduled.body.data.id}/complete`).set(as('sales_exec')).send({});
    expect(complete.status).toBe(404);
  });
});

describe('POST /leads/:id/convert', () => {
  it('creates a customer once, then returns it idempotently', async () => {
    const lead = await createLead('sales_exec', { name: 'Convert Me', city: 'Nashik' });
    const url = `${api}/leads/${lead.id}/convert`;

    const mismatch = await request(app)
      .post(url)
      .set(as('sales_exec'))
      .send({ stateCode: '27', gstin: '29ABCDE1234F1Z5' });
    expect(mismatch.status).toBe(400);

    const first = await request(app).post(url).set(as('sales_exec')).send({ stateCode: '27' });
    expect(first.status).toBe(201);
    expect(first.body.data.customer.customerCode).toMatch(/^CUS-\d{4}$/);
    expect(first.body.data.customer.city).toBe('Nashik');
    expect(first.body.data.lead.customerId).toBe(first.body.data.customer.id);

    const second = await request(app).post(url).set(as('sales_exec')).send({ stateCode: '27' });
    expect(second.status).toBe(200);
    expect(second.body.data.customer.id).toBe(first.body.data.customer.id);
    expect(await Customer.countDocuments({ sourceLeadId: lead.id })).toBe(1);
  });
});

describe('customers', () => {
  it('scopes by owner and department, and never returns PAN', async () => {
    const mine = await request(app)
      .post(`${api}/customers`)
      .set(as('sales_exec2'))
      .send({ name: 'Scoped Customer', phone: nextPhone(), stateCode: '27' });
    expect(mine.status).toBe(201);
    const id = mine.body.data.id as string;
    expect(mine.body.data).not.toHaveProperty('pan');

    expect((await request(app).get(`${api}/customers/${id}`).set(as('sales_exec'))).status).toBe(404);
    expect((await request(app).get(`${api}/customers/${id}`).set(as('sales_mgr'))).status).toBe(200);
    expect((await request(app).get(`${api}/customers/${id}`).set(as('admin_sales'))).status).toBe(200);
    expect((await request(app).get(`${api}/customers`).set(as('site_sup'))).status).toBe(403);
  });

  it('aggregates active projects, billed and paid amounts', async () => {
    const created = await request(app)
      .post(`${api}/customers`)
      .set(as('admin_sales'))
      .send({ name: 'Totals Customer', phone: nextPhone(), stateCode: '27' });
    const customerId = created.body.data.id as string;
    const actor = userIds.super_admin;

    const base = { customerId, startDate: new Date(), createdBy: actor };
    const [project] = await Project.create([
      { ...base, projectCode: 'PRJ-T1', name: 'Villa', status: 'active', contractValuePaise: 500_000_00 },
      { ...base, projectCode: 'PRJ-T2', name: 'Old', status: 'completed', contractValuePaise: 100_000_00 },
    ]);
    const invoice = {
      customerId,
      projectId: project._id,
      createdBy: actor,
      subtotalPaise: 100_000_00,
      taxPaise: 0,
      grandTotalPaise: 100_000_00,
      balanceDuePaise: 60_000_00,
      supplyType: 'intra_state',
      financialYear: '2026-27',
      invoiceType: 'tax_invoice',
    };
    await Invoice.create([
      { ...invoice, invoiceNumber: 'INV/T/1', postingStatus: 'posted', amountPaidPaise: 40_000_00, issueDate: new Date(), dueDate: new Date() },
      { ...invoice, postingStatus: 'unposted', amountPaidPaise: 0 },
    ]);

    const res = await request(app).get(`${api}/customers/${customerId}`).set(as('admin_sales'));
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    expect(res.body.data).toMatchObject({ activeProjectCount: 1, billedPaise: 100_000_00, paidPaise: 40_000_00 });
    expect(res.body.data.projects).toHaveLength(2);
  });

  it('PATCH validates the GSTIN against the stored state code', async () => {
    const created = await request(app)
      .post(`${api}/customers`)
      .set(as('admin_sales'))
      .send({ name: 'Gst Customer', phone: nextPhone(), stateCode: '27' });
    const url = `${api}/customers/${created.body.data.id}`;
    expect((await request(app).patch(url).set(as('admin_sales')).send({ gstin: '29ABCDE1234F1Z5' })).status).toBe(400);
    const ok = await request(app).patch(url).set(as('admin_sales')).send({ gstin: '27abcde1234f1z5' });
    expect(ok.status).toBe(200);
    expect(ok.body.data.gstin).toBe('27ABCDE1234F1Z5');
  });
});

describe('GET /leads/assignees', () => {
  it('lists only same-department lead users for a manager; forbids executives', async () => {
    expect((await request(app).get(`${api}/leads/assignees`).set(as('sales_exec'))).status).toBe(403);
    const res = await request(app).get(`${api}/leads/assignees`).set(as('sales_mgr'));
    expect(res.status).toBe(200);
    const ids = res.body.data.map((u: { id: string }) => u.id);
    expect(ids).toContain(userIds.sales_exec2);
    expect(ids).not.toContain(userIds.accountant);
  });
});

describe('seedDemoCrm', () => {
  it('creates tagged demo leads once, then skips them', async () => {
    const first = await seedDemoCrm({ nodeEnv: 'test' });
    expect(first.leads.created).toBe(15);
    expect(first.customers).toBe(3);
    expect(await Lead.countDocuments({ tags: 'demo' })).toBe(15);

    const second = await seedDemoCrm({ nodeEnv: 'test' });
    expect(second.leads).toEqual({ created: 0, skipped: 15 });
    expect(await Lead.countDocuments({ tags: 'demo' })).toBe(15);
    await expect(seedDemoCrm({ nodeEnv: 'production' })).rejects.toThrow(/production/);
  });
});
