import bcrypt from 'bcryptjs';
import type { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { insertReturningId, query } from '../config/db';
import { env } from '../config/env';
import type { AuthUser, UserRole } from '../types';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../utils/httpError';

const registerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().toLowerCase().email().max(255),
  password: z.string().min(8).max(72),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
  password: z.string().min(1).max(72),
});

interface UserRow {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  passwordHash?: string;
}

function signToken(user: AuthUser): string {
  return jwt.sign(
    { sub: user.id, name: user.name, email: user.email, role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'] },
  );
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const data = registerSchema.parse(req.body);

  const existing = await query<{ id: number }>('SELECT id FROM users WHERE email = :email', {
    email: data.email,
  });
  if (existing.length > 0) {
    throw new HttpError(409, 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(data.password, 10);
  const id = await insertReturningId(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES (:name, :email, :passwordHash, 'tourist')
     RETURNING id INTO :id`,
    { name: data.name, email: data.email, passwordHash },
  );

  const user: AuthUser = { id, name: data.name, email: data.email, role: 'tourist' };
  res.status(201).json({ token: signToken(user), user });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const data = loginSchema.parse(req.body);

  const rows = await query<UserRow>(
    `SELECT id, name, email, role, password_hash AS "passwordHash"
     FROM users WHERE email = :email`,
    { email: data.email },
  );

  const row = rows[0];
  if (!row) throw new HttpError(401, 'Invalid email or password');

  const valid = await bcrypt.compare(data.password, row.passwordHash ?? '');
  if (!valid) throw new HttpError(401, 'Invalid email or password');

  const user: AuthUser = { id: row.id, name: row.name, email: row.email, role: row.role };
  res.json({ token: signToken(user), user });
});
