import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from '../errors';

type Role = 'USER' | 'ADMIN';

export interface AuthRequest extends Request {
  user?: { id: number; role: Role };
}

// Verifies the Bearer token and attaches the user to the request.
export function requireAuth(req: AuthRequest, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return next(new AppError(401, 'Missing token'));
  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET!) as { id: number; role: Role };
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch {
    next(new AppError(401, 'Invalid token'));
  }
}

// Must run after requireAuth.
export function requireAdmin(req: AuthRequest, _res: Response, next: NextFunction) {
  if (req.user?.role !== 'ADMIN') return next(new AppError(403, 'Admin only'));
  next();
}