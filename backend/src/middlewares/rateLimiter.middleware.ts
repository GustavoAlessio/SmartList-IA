import rateLimit from 'express-rate-limit';
import { env } from '../config/env';

// Rate limiter geral para todas as rotas
export const generalLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS, // 15 minutos
  max: env.RATE_LIMIT_MAX,            // 100 requests por janela
  message: {
    success: false,
    error: 'Muitas requisições. Tente novamente em alguns minutos.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Rate limiter mais restrito para autenticação (anti-brute-force)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 10,                   // Máximo 10 tentativas
  message: {
    success: false,
    error: 'Muitas tentativas de login. Aguarde 15 minutos.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
