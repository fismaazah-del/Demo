import dotenv from 'dotenv';

dotenv.config();

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT ?? 4000),
  clientUrl: process.env.CLIENT_URL ?? 'http://localhost:5173',

  jwtSecret: required('JWT_SECRET', 'dev-only-insecure-secret-change-me'),

  googleClientId: process.env.GOOGLE_CLIENT_ID ?? '',
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
  googleCallbackUrl: process.env.GOOGLE_CALLBACK_URL ?? 'http://localhost:4000/api/auth/google/callback',

  enableDevLogin: process.env.ENABLE_DEV_LOGIN === 'true' && process.env.NODE_ENV !== 'production',

  sendgridApiKey: process.env.SENDGRID_API_KEY ?? '',
  sendgridFromEmail: process.env.SENDGRID_FROM_EMAIL ?? 'noreply@purposediscovery.app',

  gcsBucket: process.env.GCS_BUCKET ?? '',
};

export const isGoogleOAuthConfigured = Boolean(env.googleClientId && env.googleClientSecret);
