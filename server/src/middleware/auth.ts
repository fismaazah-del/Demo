import { NextFunction, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { AUTH_COOKIE_NAME, verifyAuthToken } from '../lib/jwt';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface User {
      id: string;
      email: string;
      name: string;
      role: 'PARTICIPANT' | 'ADMIN';
    }
  }
}

export async function attachUser(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (!token) {
      next();
      return;
    }

    const payload = verifyAuthToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (user) {
      req.user = { id: user.id, email: user.email, name: user.name, role: user.role };
    }
    next();
  } catch {
    next();
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (req.user.role !== 'ADMIN') {
    res.status(403).json({ error: 'Administrator access required.' });
    return;
  }
  next();
}
