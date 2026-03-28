import { Router } from 'express';
import { authController } from '../controllers/AuthController';
import { validate } from '../middlewares/validate.middleware';
import { authMiddleware } from '../middlewares/auth.middleware';
import { z } from 'zod';

const router = Router();

const registerSchema = z.object({
  body: z.object({
    nome: z.string().min(2, 'Nome deve ter no mínimo 2 caracteres').max(100),
    telefone: z
      .string()
      .regex(/^\d{10,15}$/, 'Telefone deve conter 10-15 dígitos'),
    senha: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
  }),
});

const loginSchema = z.object({
  body: z.object({
    telefone: z.string().regex(/^\d{10,15}$/),
    senha: z.string().min(1, 'Senha é obrigatória'),
  }),
});

router.post('/register', validate(registerSchema), authController.register.bind(authController));
router.post('/login', validate(loginSchema), authController.login.bind(authController));
router.get('/me', authMiddleware, authController.perfil.bind(authController));

export default router;
