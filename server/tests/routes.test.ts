import jwt from 'jsonwebtoken';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { env } from '../src/config/env';
import type { AccessTokenPayload, RolePermissionEntry } from '../src/middleware/auth';
import { DATA_SCOPES, ROLE_TIERS } from '../src/utils/constants';

/**
 * Route wiring tests. None of these reach MongoDB: every request is decided by authentication,
 * permission, validation or a 501 stub before any query runs.
 */
const app = createApp();
const api = env.API_PREFIX;
const validId = '507f1f77bcf86cd799439011';

function tokenWith(permissions: RolePermissionEntry[]): string {
  const payload: AccessTokenPayload = {
    sub: '507f191e810c19729de860ea',
    email: 'staff@example.com',
    name: 'Test Staff',
    roleId: '507f191e810c19729de860eb',
    roleCode: 'sales_exec',
    roleTier: ROLE_TIERS.STAFF,
    assignedProjectIds: [],
    dataScope: DATA_SCOPES.OWN,
    permissions,
    sessionVersion: 1,
    type: 'access',
  };
  return `Bearer ${jwt.sign(payload, env.ACCESS_TOKEN_SECRET, { expiresIn: '5m' })}`;
}

const noPermissions = tokenWith([]);
const leadsViewer = tokenWith([{ module: 'leads', actions: ['view'] }]);
const leadsEditor = tokenWith([{ module: 'leads', actions: ['view', 'edit'] }]);
const paymentsViewer = tokenWith([{ module: 'payments', actions: ['view'] }]);
const inventoryViewer = tokenWith([{ module: 'inventory', actions: ['view'] }]);

describe('authentication and authorization', () => {
  it('rejects requests without a token', async () => {
    const res = await request(app).get(`${api}/leads`);
    expect(res.status).toBe(401);
    expect(res.body).toMatchObject({ success: false, code: 'UNAUTHENTICATED' });
  });

  it('rejects an invalid token', async () => {
    const res = await request(app).get(`${api}/invoices`).set('Authorization', 'Bearer not-a-jwt');
    expect(res.status).toBe(401);
  });

  it('rejects an authenticated user without the module permission', async () => {
    const res = await request(app).get(`${api}/leads`).set('Authorization', noPermissions);
    expect(res.status).toBe(403);
    expect(res.body.code).toBe('FORBIDDEN');
  });

  it('requires edit, not just view, for write routes', async () => {
    const res = await request(app).patch(`${api}/leads/${validId}`).set('Authorization', leadsViewer);
    expect(res.status).toBe(403);
  });

  it('requires both permissions on lead convert (leads.edit + customers.create)', async () => {
    const res = await request(app).post(`${api}/leads/${validId}/convert`).set('Authorization', leadsEditor);
    expect(res.status).toBe(403);
    expect(res.body.message).toContain('customers');
  });

  it('accepts either permission on "A or B" routes', async () => {
    const allowed = await request(app)
      .get(`${api}/finance/transactions/${validId}`)
      .set('Authorization', paymentsViewer);
    expect(allowed.status).toBe(501);

    const denied = await request(app)
      .get(`${api}/finance/transactions/${validId}`)
      .set('Authorization', leadsViewer);
    expect(denied.status).toBe(403);
    expect(denied.body.message).toContain('accounting.view or payments.view');
  });

  it('keeps webhooks free of JWT auth (signature-verified in step 7)', async () => {
    const res = await request(app).post(`${api}/webhooks/payment-gateway`).send({});
    expect(res.status).toBe(501);
    expect(res.body.code).toBe('INTEGRATION_ERROR');
  });
});

describe('validation', () => {
  it('returns 400, not a CastError 500, for a malformed id', async () => {
    const res = await request(app).get(`${api}/leads/not-an-id`).set('Authorization', leadsViewer);
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(res.body.errors[0].field).toBe('id');
  });

  it('rejects list queries outside the contract limits', async () => {
    const limit = await request(app).get(`${api}/leads?limit=500`).set('Authorization', leadsViewer);
    expect(limit.status).toBe(400);

    const sort = await request(app).get(`${api}/leads?sortBy=passwordHash`).set('Authorization', leadsViewer);
    expect(sort.status).toBe(400);

    const range = await request(app)
      .get(`${api}/leads?from=2026-12-31&to=2026-01-01`)
      .set('Authorization', leadsViewer);
    expect(range.status).toBe(400);
  });
});

describe('route table', () => {
  it('returns 501 for prototype routes not built yet', async () => {
    // Lead messages arrive with the WhatsApp mock step.
    const res = await request(app).get(`${api}/leads/${validId}/messages`).set('Authorization', leadsViewer);
    expect(res.status).toBe(501);
    expect(res.body.message).toContain('not implemented yet');
  });

  it('labels deferred routes', async () => {
    const res = await request(app)
      .get(`${api}/dashboard/sales`)
      .set('Authorization', tokenWith([{ module: 'dashboard', actions: ['view'] }]));
    expect(res.status).toBe(501);
    expect(res.body.message).toContain('deferred');
  });

  it('matches fixed paths before /:id', async () => {
    const res = await request(app)
      .get(`${api}/quotations/summary`)
      .set('Authorization', tokenWith([{ module: 'quotations', actions: ['view'] }]));
    expect(res.status).toBe(501);
  });

  it('moved the stock list from GET /inventory to /inventory/stock-balances', async () => {
    const old = await request(app).get(`${api}/inventory`).set('Authorization', inventoryViewer);
    expect(old.status).toBe(404);
    const movements = await request(app).get(`${api}/inventory/movements`).set('Authorization', inventoryViewer);
    expect(movements.status).toBe(501);
  });

  it('serves the follow-up and lead-source routers at top level', async () => {
    // A malformed id is rejected by the mounted router before any database access.
    const followUps = await request(app)
      .patch(`${api}/follow-ups/not-an-id/complete`)
      .set('Authorization', tokenWith([{ module: 'leads', actions: ['view', 'edit'] }]))
      .send({});
    expect(followUps.status).toBe(400);
    const analytics = await request(app).get(`${api}/lead-sources/analytics`).set('Authorization', leadsViewer);
    expect(analytics.status).toBe(403); // needs reports.view
  });
});
