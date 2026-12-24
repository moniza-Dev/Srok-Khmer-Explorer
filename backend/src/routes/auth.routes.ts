import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { login, register } from '../controllers/auth.controller';

export const authRoutes = Router();

// 10 login or register attempts per 15 minutes from one address.
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10 });

authRoutes.post('/register', authLimiter, register);
authRoutes.post('/login', authLimiter, login);