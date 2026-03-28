import { Response, NextFunction } from 'express';
import { authService } from '../services/AuthService';
import { AuthRequest } from '../types';

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      error: 'Token de autenticação não fornecido',
    });
    return;
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = authService.verifyToken(token);
    req.userId = payload.userId;
    next();
  } catch {
    res.status(401).json({
      success: false,
      error: 'Token inválido ou expirado',
    });
  }
}
