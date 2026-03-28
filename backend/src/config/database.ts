import mongoose from 'mongoose';
import { env } from './env';
import { logger } from './logger';

export async function connectDatabase(): Promise<void> {
  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    logger.info('✅ MongoDB conectado com sucesso');
  } catch (error) {
    logger.error('❌ Erro ao conectar no MongoDB:', error);
    process.exit(1);
  }
}

// Eventos de conexão
mongoose.connection.on('disconnected', () => {
  logger.warn('⚠️  MongoDB desconectado');
});

mongoose.connection.on('error', (err) => {
  logger.error('❌ Erro no MongoDB:', err);
});

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  logger.info('MongoDB desconectado');
}
