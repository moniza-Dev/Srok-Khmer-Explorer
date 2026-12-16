import type { UserRole } from './index';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        name: string;
        email: string;
        role: UserRole;
      };
    }
  }
}

export {};
