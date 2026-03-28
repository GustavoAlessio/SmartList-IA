import { Request, Response } from 'express';
import { authService } from '../services/AuthService';
import { logger } from '../config/logger';

export class AuthController {
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { nome, telefone, senha } = req.body;
      const { user, token } = await authService.register({ nome, telefone, senha });

      res.status(201).json({
        success: true,
        data: { user, token },
        message: 'Usuário registrado com sucesso',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao registrar';
      logger.error('Erro no registro:', error);
      res.status(400).json({ success: false, error: message });
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    try {
      const { telefone, senha } = req.body;
      const { user, token } = await authService.login({ telefone, senha });

      res.status(200).json({
        success: true,
        data: { user, token },
        message: 'Login realizado com sucesso',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao fazer login';
      logger.error('Erro no login:', error);
      res.status(401).json({ success: false, error: message });
    }
  }

  async perfil(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).userId;
      const { userRepository } = await import('../repositories/UserRepository');
      const user = await userRepository.findById(userId);

      if (!user) {
        res.status(404).json({ success: false, error: 'Usuário não encontrado' });
        return;
      }

      res.json({ success: true, data: { user } });
    } catch (error) {
      logger.error('Erro ao buscar perfil:', error);
      res.status(500).json({ success: false, error: 'Erro interno' });
    }
  }
}

export const authController = new AuthController();
