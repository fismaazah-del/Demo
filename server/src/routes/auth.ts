import { Router } from 'express';
import { z } from 'zod';
import rateLimit from 'express-rate-limit';
import { passport } from '../lib/passport';
import { prisma } from '../lib/prisma';
import { AUTH_COOKIE_NAME, signAuthToken } from '../lib/jwt';
import { env, isGoogleOAuthConfigured } from '../config/env';
import { requireAuth } from '../middleware/auth';

const router = Router();

const AUTH_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: env.isProduction,
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

function issueAuthCookie(res: import('express').Response, user: { id: string; role: 'PARTICIPANT' | 'ADMIN' }) {
  const token = signAuthToken({ userId: user.id, role: user.role });
  res.cookie(AUTH_COOKIE_NAME, token, AUTH_COOKIE_OPTIONS);
}

router.get('/google', (req, res, next) => {
  if (!isGoogleOAuthConfigured) {
    return res.status(503).json({ error: 'Google OAuth is not configured on this server.' });
  }
  passport.authenticate('google', { scope: ['profile', 'email'], session: false })(req, res, next);
});

router.get('/google/callback', (req, res, next) => {
  if (!isGoogleOAuthConfigured) {
    return res.status(503).json({ error: 'Google OAuth is not configured on this server.' });
  }
  passport.authenticate('google', { session: false, failureRedirect: `${env.clientUrl}/login?error=google` })(
    req,
    res,
    () => {
      const user = req.user as unknown as { id: string; role: 'PARTICIPANT' | 'ADMIN' } | undefined;
      if (!user) {
        return res.redirect(`${env.clientUrl}/login?error=google`);
      }
      issueAuthCookie(res, user);
      res.redirect(`${env.clientUrl}/dashboard`);
    },
  )(req, res, next);
});

const devLoginLimiter = rateLimit({ windowMs: 60_000, max: 20 });
const devLoginSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(200),
});

// Development-only email login so the platform can be exercised end-to-end
// without real Google OAuth credentials. Disabled unless ENABLE_DEV_LOGIN=true
// and NODE_ENV !== 'production' (enforced in env.ts).
router.post('/dev-login', devLoginLimiter, async (req, res) => {
  if (!env.enableDevLogin) {
    return res.status(404).json({ error: 'Not found.' });
  }

  const parsed = devLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.errors[0]?.message ?? 'Invalid input.' });
  }

  const { email, name } = parsed.data;
  const user = await prisma.user.upsert({
    where: { email },
    create: { email, name },
    update: {},
  });

  issueAuthCookie(res, user);
  res.json({ id: user.id, email: user.email, name: user.name, role: user.role });
});

router.get('/me', requireAuth, (req, res) => {
  res.json(req.user);
});

router.post('/logout', (_req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME);
  res.json({ ok: true });
});

router.get('/config', (_req, res) => {
  res.json({ googleEnabled: isGoogleOAuthConfigured, devLoginEnabled: env.enableDevLogin });
});

export default router;
