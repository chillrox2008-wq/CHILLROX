import type { Request, Response, NextFunction } from 'express';

export interface AuthUser {
  uid: string;
  email?: string;
  name?: string;
  picture?: string;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}

export const optionalAuth = async (
  _req: AuthRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  next();
};

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  if (!req.user) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
};
