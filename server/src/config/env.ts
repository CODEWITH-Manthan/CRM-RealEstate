import dotenv from 'dotenv';
import { z } from 'zod';
import { PAYMENT_PROVIDERS, WHATSAPP_PROVIDERS } from '../utils/constants';

dotenv.config();

/** Treat `KEY=` (empty string from dotenv) as unset, so defaults and optional() apply. */
const blankAsUnset = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema);

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'staging', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  API_PREFIX: z.string().min(1).default('/api/v1'),
  MONGODB_URI: z.string().min(1).default('mongodb://127.0.0.1:27017/buildcore_crm'),
  ACCESS_TOKEN_SECRET: z.string().min(16).default('dev-only-access-secret-change-in-production'),
  REFRESH_TOKEN_SECRET: z.string().min(16).default('dev-only-refresh-secret-change-in-production'),
  ACCESS_TOKEN_EXPIRES_IN: z.string().default('15m'),
  REFRESH_TOKEN_EXPIRES_IN: z.string().default('7d'),
  ENCRYPTION_KEY: z.string().optional(),
  // Comma-separated list of browser origins allowed to call the API (CORS). Never '*'.
  FRONTEND_URL: blankAsUnset(
    z
      .string()
      .default('http://localhost:5173')
      .transform((value) => value.split(',').map((origin) => origin.trim()).filter(Boolean))
      .pipe(z.array(z.url().refine((origin) => origin !== '*', 'must be a full origin, not *')).min(1)),
  ),
  // Number of reverse-proxy hops in front of the server (1 on Render). 0 = trust none.
  TRUST_PROXY: blankAsUnset(z.coerce.number().int().min(0).max(5).default(0)),
  // Built frontend (client/dist) to serve from this server, giving one URL for site and API.
  CLIENT_DIST_DIR: blankAsUnset(z.string().optional()),
  // [PLACEHOLDER] Company GST registration used for CGST+SGST vs IGST and invoice snapshots.
  COMPANY_STATE_CODE: blankAsUnset(
    z.string().regex(/^\d{2}$/, 'must be a 2-digit GST state code').default('27'),
  ),
  COMPANY_GSTIN: blankAsUnset(z.string().trim().toUpperCase().optional()),
  // Password for seeded demo users. Never used in production.
  DEMO_PASSWORD: blankAsUnset(z.string().min(8).optional()),
  PAYMENT_PROVIDER: blankAsUnset(z.enum(PAYMENT_PROVIDERS).default('none')),
  PAYMENT_KEY_ID: z.string().optional(),
  PAYMENT_KEY_SECRET: z.string().optional(),
  PAYMENT_WEBHOOK_SECRET: z.string().optional(),
  WHATSAPP_PROVIDER: blankAsUnset(z.enum(WHATSAPP_PROVIDERS).default('none')),
  WHATSAPP_VERIFY_TOKEN: z.string().optional(),
  WHATSAPP_APP_SECRET: z.string().optional(),
  INSTAGRAM_APP_SECRET: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
  throw new Error(`Invalid environment configuration: ${issues}`);
}

/** Staging and production are reachable from the internet. */
export const isDeployed = (nodeEnv: string) => nodeEnv === 'staging' || nodeEnv === 'production';

if (isDeployed(parsed.data.NODE_ENV)) {
  // The dev-only defaults are public (they are in this file), so anyone could forge tokens with them.
  if (
    parsed.data.ACCESS_TOKEN_SECRET.startsWith('dev-only-') ||
    parsed.data.REFRESH_TOKEN_SECRET.startsWith('dev-only-') ||
    parsed.data.ACCESS_TOKEN_SECRET.length < 32 ||
    parsed.data.REFRESH_TOKEN_SECRET.length < 32 ||
    parsed.data.ACCESS_TOKEN_SECRET === parsed.data.REFRESH_TOKEN_SECRET
  ) {
    throw new Error(
      'Staging and production must define distinct ACCESS_TOKEN_SECRET and REFRESH_TOKEN_SECRET of at least 32 characters.',
    );
  }
}

if (parsed.data.NODE_ENV === 'production') {
  // Mock adapters are development-only (API_CONTRACT section 11).
  if (parsed.data.PAYMENT_PROVIDER === 'mock' || parsed.data.WHATSAPP_PROVIDER === 'mock') {
    throw new Error('Mock PAYMENT_PROVIDER / WHATSAPP_PROVIDER cannot be used when NODE_ENV=production.');
  }
}

const gstin = parsed.data.COMPANY_GSTIN;
if (gstin && gstin.slice(0, 2) !== parsed.data.COMPANY_STATE_CODE) {
  throw new Error('COMPANY_GSTIN must start with COMPANY_STATE_CODE.');
}

if (parsed.data.PAYMENT_PROVIDER === 'mock' && !parsed.data.PAYMENT_WEBHOOK_SECRET) {
  throw new Error('PAYMENT_PROVIDER=mock requires PAYMENT_WEBHOOK_SECRET to sign webhooks.');
}

export const env = parsed.data;
