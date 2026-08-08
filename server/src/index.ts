import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env, isGoogleOAuthConfigured } from './config/env';
import { passport } from './lib/passport';
import { attachUser } from './middleware/auth';
import authRoutes from './routes/auth';
import assessmentRoutes from './routes/assessments';
import giftRoutes from './routes/gifts';
import adminRoutes from './routes/admin';

const app = express();

app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(passport.initialize());
app.use(attachUser);

const apiLimiter = rateLimit({ windowMs: 60_000, max: 300 });
app.use('/api', apiLimiter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', googleOAuthConfigured: isGoogleOAuthConfigured });
});

app.use('/api/auth', authRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/gifts', giftRoutes);
app.use('/api/admin', adminRoutes);

app.use((req, res) => {
  res.status(404).json({ error: `No route for ${req.method} ${req.path}` });
});

// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  // eslint-disable-next-line no-console
  console.error(err);
  res.status(500).json({ error: 'Unexpected server error.' });
});

app.listen(env.port, () => {
  // eslint-disable-next-line no-console
  console.log(`PDP API listening on http://localhost:${env.port} (${env.nodeEnv})`);
  if (!isGoogleOAuthConfigured) {
    // eslint-disable-next-line no-console
    console.warn('Google OAuth is not configured - set GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET to enable it.');
  }
});
