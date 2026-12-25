import { afterEach, describe, expect, it, vi } from 'vitest';

const KEYS = [
  'NODE_ENV',
  'ACCESS_TOKEN_SECRET',
  'REFRESH_TOKEN_SECRET',
  'PAYMENT_PROVIDER',
  'PAYMENT_WEBHOOK_SECRET',
  'WHATSAPP_PROVIDER',
  'COMPANY_STATE_CODE',
  'COMPANY_GSTIN',
  'FRONTEND_URL',
  'TRUST_PROXY',
] as const;
const original = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));

/** Explicitly set every key the guard reads, so values from a local server/.env never leak in. */
async function loadEnv(overrides: Partial<Record<(typeof KEYS)[number], string>>) {
  vi.resetModules();
  const values = {
    NODE_ENV: 'development',
    ACCESS_TOKEN_SECRET: 'test-access-secret-0123456789-abcdefgh',
    REFRESH_TOKEN_SECRET: 'test-refresh-secret-0123456789-abcdefgh',
    PAYMENT_PROVIDER: '',
    PAYMENT_WEBHOOK_SECRET: '',
    WHATSAPP_PROVIDER: '',
    COMPANY_STATE_CODE: '',
    COMPANY_GSTIN: '',
    FRONTEND_URL: '',
    TRUST_PROXY: '',
    ...overrides,
  };
  for (const k of KEYS) process.env[k] = values[k];
  return (await import('../src/config/env')).env;
}

afterEach(() => {
  for (const k of KEYS) {
    if (original[k] === undefined) delete process.env[k];
    else process.env[k] = original[k];
  }
  vi.resetModules();
});

describe('env configuration', () => {
  it('treats blank provider values as none and defaults the company state code', async () => {
    const env = await loadEnv({});
    expect(env.PAYMENT_PROVIDER).toBe('none');
    expect(env.WHATSAPP_PROVIDER).toBe('none');
    expect(env.COMPANY_STATE_CODE).toBe('27');
  });

  it('refuses mock providers in production', async () => {
    await expect(loadEnv({ NODE_ENV: 'production', PAYMENT_PROVIDER: 'mock', PAYMENT_WEBHOOK_SECRET: 'x' }))
      .rejects.toThrow(/NODE_ENV=production/);
    await expect(loadEnv({ NODE_ENV: 'production', WHATSAPP_PROVIDER: 'mock' })).rejects.toThrow(
      /NODE_ENV=production/,
    );
  });

  it('requires a webhook secret for the mock gateway', async () => {
    await expect(loadEnv({ PAYMENT_PROVIDER: 'mock' })).rejects.toThrow(/PAYMENT_WEBHOOK_SECRET/);
  });

  it('rejects a company GSTIN from another state', async () => {
    await expect(loadEnv({ COMPANY_STATE_CODE: '27', COMPANY_GSTIN: '29ABCDE1234F1Z5' })).rejects.toThrow(
      /COMPANY_GSTIN/,
    );
  });

  it('requires strong, distinct token secrets in staging (publicly reachable)', async () => {
    await expect(
      loadEnv({ NODE_ENV: 'staging', ACCESS_TOKEN_SECRET: 'dev-only-access-secret-change-in-production' }),
    ).rejects.toThrow(/at least 32 characters/);
    await expect(loadEnv({ NODE_ENV: 'staging', ACCESS_TOKEN_SECRET: 'short-but-sixteen+' })).rejects.toThrow(
      /at least 32 characters/,
    );
    const same = 'the-same-secret-for-both-tokens-0123456789';
    await expect(
      loadEnv({ NODE_ENV: 'staging', ACCESS_TOKEN_SECRET: same, REFRESH_TOKEN_SECRET: same }),
    ).rejects.toThrow(/distinct/);
    await expect(loadEnv({ NODE_ENV: 'staging' })).resolves.toMatchObject({ NODE_ENV: 'staging' });
  });

  it('parses FRONTEND_URL as a list of origins and rejects *', async () => {
    const env = await loadEnv({ FRONTEND_URL: 'https://a.example.com, http://localhost:5173' });
    expect(env.FRONTEND_URL).toEqual(['https://a.example.com', 'http://localhost:5173']);
    await expect(loadEnv({ FRONTEND_URL: '*' })).rejects.toThrow(/FRONTEND_URL/);
  });

  it('defaults TRUST_PROXY to 0 and accepts 1', async () => {
    expect((await loadEnv({})).TRUST_PROXY).toBe(0);
    expect((await loadEnv({ TRUST_PROXY: '1' })).TRUST_PROXY).toBe(1);
  });
});
