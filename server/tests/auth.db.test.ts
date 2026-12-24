import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { env } from '../src/config/env';
import { AuditLog, Role, User } from '../src/models';
import { seedAccess } from '../src/seed/seedAccess';
import { DB_HOOK_TIMEOUT_MS, startMemoryDb, stopMemoryDb } from './helpers/memoryDb';

const app = createApp();
const api = env.API_PREFIX;
const PASSWORD = 'test-demo-password';

async function login(email: string, password = PASSWORD) {
  return request(app).post(`${api}/auth/login`).send({ email, password });
}

beforeAll(async () => {
  await startMemoryDb();
  await seedAccess({ password: PASSWORD, nodeEnv: 'test' });
}, DB_HOOK_TIMEOUT_MS);

afterAll(async () => {
  await stopMemoryDb();
});

describe('seedAccess', () => {
  it('creates 14 roles and 14 demo users, and is idempotent', async () => {
    expect(await Role.countDocuments()).toBe(14);
    expect(await User.countDocuments()).toBe(14);

    const second = await seedAccess({ password: PASSWORD, nodeEnv: 'test' });
    expect(second.roles).toEqual({ created: 0, updated: 14 });
    expect(second.users).toEqual({ created: 0, updated: 14 });
    expect(await Role.countDocuments()).toBe(14);
    expect(await User.countDocuments()).toBe(14);
  });

  it('stores a bcrypt hash, never the password', async () => {
    const user = await User.findOne({ email: 'accountant@buildcore.test' }).select('+passwordHash').lean();
    expect(user?.passwordHash).toMatch(/^\$2[aby]\$12\$/);
    expect(user?.passwordHash).not.toContain(PASSWORD);
  });

  it('writes an audit entry', async () => {
    expect(await AuditLog.countDocuments({ action: 'SEED_DEMO_ACCESS' })).toBeGreaterThan(0);
  });

  it('refuses to run in production or with a short password', async () => {
    await expect(seedAccess({ password: PASSWORD, nodeEnv: 'production' })).rejects.toThrow(/production/);
    await expect(seedAccess({ password: 'short', nodeEnv: 'test' })).rejects.toThrow(/8 characters/);
  });
});

describe('login and current user', () => {
  it('returns a token and the CurrentUser with moduleLevels and navModules', async () => {
    const res = await login('sales_exec@buildcore.test');
    expect(res.status).toBe(200);
    expect(res.body.data.accessToken).toEqual(expect.any(String));
    const user = res.body.data.user;
    expect(user).toMatchObject({ email: 'sales_exec@buildcore.test', role: { code: 'sales_exec', dataScope: 'OWN' } });
    expect(user.moduleLevels.leads).toBe('Own');
    expect(user.navModules).toEqual(expect.arrayContaining(['dashboard', 'leads', 'calendar', 'customers', 'quotations']));
    expect(user.navModules).not.toContain('accounting');
    expect(JSON.stringify(res.body)).not.toMatch(/passwordHash|sessionVersion|twoFactorSecret/);
  });

  it('rejects a wrong password', async () => {
    const res = await login('sales_exec@buildcore.test', 'wrong-password');
    expect(res.status).toBe(401);
  });

  it('serves /users/me fresh from the database', async () => {
    const { body } = await login('fin_mgr@buildcore.test');
    const token = `Bearer ${body.data.accessToken}`;

    const me = await request(app).get(`${api}/users/me`).set('Authorization', token);
    expect(me.status).toBe(200);
    expect(me.body.data).toMatchObject({ role: { code: 'fin_mgr' }, moduleLevels: { invoices: 'Approve' } });

    // Deactivation applies at once, even though the access token is still valid.
    await User.updateOne({ email: 'fin_mgr@buildcore.test' }, { $set: { isActive: false } });
    const after = await request(app).get(`${api}/users/me`).set('Authorization', token);
    expect(after.status).toBe(401);
    await User.updateOne({ email: 'fin_mgr@buildcore.test' }, { $set: { isActive: true } });
  });
});

describe('server-side permissions for seeded roles', () => {
  it('blocks a sales executive from finance and allows the leads list', async () => {
    const { body } = await login('sales_exec@buildcore.test');
    const token = `Bearer ${body.data.accessToken}`;

    expect((await request(app).get(`${api}/finance/journals`).set('Authorization', token)).status).toBe(403);
    const leads = await request(app).get(`${api}/leads`).set('Authorization', token);
    expect(leads.status).toBe(200);
    expect(leads.body.meta).toMatchObject({ page: 1, total: 0 });
  });

  it('serves the role matrix to roles.view holders only', async () => {
    const admin = await login('super_admin@buildcore.test');
    const matrix = await request(app)
      .get(`${api}/roles/matrix`)
      .set('Authorization', `Bearer ${admin.body.data.accessToken}`);
    expect(matrix.status).toBe(200);
    expect(matrix.body.data.roles[0]).toEqual({ code: 'super_admin', name: 'Super Admin' });
    expect(matrix.body.data.roles).toHaveLength(14);

    const exec = await login('sales_exec@buildcore.test');
    const denied = await request(app)
      .get(`${api}/roles/matrix`)
      .set('Authorization', `Bearer ${exec.body.data.accessToken}`);
    expect(denied.status).toBe(403);
  });
});
