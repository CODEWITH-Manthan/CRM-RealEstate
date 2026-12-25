import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { env } from '../src/config/env';

let dir: string;
let app: ReturnType<typeof createApp>;

beforeAll(() => {
  // A stand-in for client/dist.
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'buildcore-client-'));
  fs.writeFileSync(path.join(dir, 'index.html'), '<!doctype html><div id="root"></div>');
  fs.mkdirSync(path.join(dir, 'assets'));
  fs.writeFileSync(path.join(dir, 'assets', 'app.js'), 'console.log(1)');
  env.CLIENT_DIST_DIR = dir;
  app = createApp();
});

afterAll(() => {
  env.CLIENT_DIST_DIR = undefined;
  fs.rmSync(dir, { recursive: true, force: true });
});

describe('serving the built frontend', () => {
  it('serves index.html for app routes (client-side routing)', async () => {
    for (const route of ['/', '/leads', '/customers/abc']) {
      const res = await request(app).get(route);
      expect(res.status, route).toBe(200);
      expect(res.text).toContain('id="root"');
    }
  });

  it('serves static assets', async () => {
    const res = await request(app).get('/assets/app.js');
    expect(res.status).toBe(200);
    expect(res.text).toContain('console.log');
  });

  it('keeps JSON 404s for unknown API routes', async () => {
    const res = await request(app).get(`${env.API_PREFIX}/no-such-route`);
    expect(res.status).toBe(404);
    expect(res.body.code).toBe('NOT_FOUND');
  });

  it('sends a content security policy that allows the Google fonts the app uses', async () => {
    const res = await request(app).get('/');
    const csp = res.headers['content-security-policy'];
    expect(csp).toContain('https://fonts.googleapis.com');
    expect(csp).toContain("script-src 'self'");
  });
});
