import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

// Schema de validação das variáveis de ambiente
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.string().default('3000').transform(Number),
  MONGODB_URI: z.string().default('mongodb://localhost:27017/smartlist'),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET deve ter no mínimo 16 caracteres'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  WHATSAPP_SESSION_PATH: z.string().default('./whatsapp-auth'),
  CORS_ORIGINS: z.string().default('http://localhost:19006'),
  RATE_LIMIT_WINDOW_MS: z.string().default('900000').transform(Number),
  RATE_LIMIT_MAX: z.string().default('100').transform(Number),
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  console.error('❌ Variáveis de ambiente inválidas:');
  console.error(_env.error.format());
  process.exit(1);
}

export const env = _env.data;
