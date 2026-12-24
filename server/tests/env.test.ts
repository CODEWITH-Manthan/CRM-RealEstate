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
] as const;
const original = Object.fromEntries(KEYS.map((k) => [k, process.env[k]]));

/** Explicitly set every key the guard reads, so values from a local server/.env never leak in. */
async function loadEnv(overrides: Partial<Record<(typeof KEYS)[number], string>>) {
  vi.resetModules();
  const values = {
    NODE_ENV: 'development',
    ACCESS_TOKEN_SECRET: 'test-access-secret-0123456789',
    REFRESH_TOKEN_SECRET: 'test-refresh-secret-0123456789',
    PAYMENT_PROVIDER: '',
    PAYMENT_WEBHOOK_SECRET: '',
    WHATSAPP_PROVIDER: '',
    COMPANY_STATE_CODE: '',
    COMPANY_GSTIN: '',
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
});
