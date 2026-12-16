import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { HttpError } from '../utils/httpError';

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    next(new HttpError(401, 'Authentication required'));
    return;
  }

  try {
    const payload = jwt.verify(header.slice(7), env.jwtSecret) as jwt.JwtPayload;
    const id = Number(payload.sub);
    const role = payload.role;
    if (!Number.isInteger(id) || (role !== 'admin' && role !== 'tourist')) {
      throw new Error('Malformed token payload');
    }
    req.user = {
      id,
      name: String(payload.name ?? ''),
      email: String(payload.email ?? ''),
      role,
    };
    next();
  } catch {
    next(new HttpError(401, 'Invalid or expired token'));
  }
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (req.user?.role !== 'admin') {
    next(new HttpError(403, 'Admin access required'));
    return;
  }
  next();
}
