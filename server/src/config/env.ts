import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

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
  FRONTEND_URL: z.string().url().default('http://localhost:5173'),
  PAYMENT_PROVIDER: z.string().optional(),
  PAYMENT_KEY_ID: z.string().optional(),
  PAYMENT_KEY_SECRET: z.string().optional(),
  PAYMENT_WEBHOOK_SECRET: z.string().optional(),
  WHATSAPP_VERIFY_TOKEN: z.string().optional(),
  WHATSAPP_APP_SECRET: z.string().optional(),
  INSTAGRAM_APP_SECRET: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
  throw new Error(`Invalid environment configuration: ${issues}`);
}

if (parsed.data.NODE_ENV === 'production') {
  if (
    parsed.data.ACCESS_TOKEN_SECRET.startsWith('dev-only-') ||
    parsed.data.REFRESH_TOKEN_SECRET.startsWith('dev-only-')
  ) {
    throw new Error('Production environment must define strong ACCESS_TOKEN_SECRET and REFRESH_TOKEN_SECRET.');
  }
}

export const env = parsed.data;
