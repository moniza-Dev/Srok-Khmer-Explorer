import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { HttpError } from '../utils/httpError';

interface OracleError {
  errorNum?: number;
  message?: string;
}

export function notFound(req: Request, res: Response): void {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (error instanceof ZodError) {
    res.status(400).json({
      error: 'Validation failed',
      details: error.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
    return;
  }

  if (error instanceof HttpError) {
    res.status(error.status).json({ error: error.message });
    return;
  }

  const oracle = error as OracleError;
  if (oracle?.errorNum === 1) {
    res.status(409).json({ error: 'A record with the same unique value already exists' });
    return;
  }
  if (oracle?.errorNum === 2291) {
    res.status(400).json({ error: 'Referenced record does not exist' });
    return;
  }
  if (oracle?.errorNum === 2292) {
    res.status(409).json({ error: 'Record is still referenced by other data' });
    return;
  }

  console.error('[api] Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error' });
}
