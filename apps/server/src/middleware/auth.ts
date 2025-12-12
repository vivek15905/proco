import { Request, Response, NextFunction } from 'express';

import { AuthRequest } from '../types';
import { verifyAccessToken } from '../utils/jwt';

import { AppError } from './errorHandler';

declare module 'express' {
  interface Request {
    user?: AuthRequest;
  }
}

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError(401, 'Missing or invalid authorization header');
    }

    const token = authHeader.substring(7);
    const payload = verifyAccessToken(token);

    req.user = {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
    };

    next();
  } catch (error) {
    if (error instanceof AppError) {
      res.status(error.statusCode).json({
        error: { message: error.message },
      });
      return;
    }

    res.status(401).json({
      error: { message: 'Invalid token' },
    });
  }
}

export function roleMiddleware(allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        error: { message: 'User not authenticated' },
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        error: { message: 'Insufficient permissions' },
      });
      return;
    }

    next();
  };
}
