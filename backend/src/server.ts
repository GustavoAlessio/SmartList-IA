import http from 'http';
import app from './app';
import { env } from './config/env';
import { logger } from './config/logger';
import { connectDatabase } from './config/database';
import { initializeSocket, emitToUser } from './websocket/socket';
import { whatsAppService, setSocketEmitter } from './services/WhatsAppService';

async function bootstrap(): Promise<void> {
  // 1. Conecta ao banco de dados
  await connectDatabase();

  // 2. Cria servidor HTTP sobre o Express
  const httpServer = http.createServer(app);

  // 3. Inicializa Socket.IO
  initializeSocket(httpServer);

  // 4. Conecta o WhatsApp Service ao emitter de sockets
  setSocketEmitter(emitToUser);

  // 5. Inicializa integração WhatsApp (não-bloqueante)
  whatsAppService.initialize().catch((err) => {
    logger.error('Falha ao inicializar WhatsApp:', err);
    // Continua sem WhatsApp em caso de falha
  });

  // 6. Inicia o servidor HTTP
  httpServer.listen(env.PORT, () => {
    logger.info(`🚀 SmartList AI rodando na porta ${env.PORT}`);
    logger.info(`📡 Ambiente: ${env.NODE_ENV}`);
    logger.info(`🔗 API: http://localhost:${env.PORT}/api`);
    logger.info(`❤️  Health: http://localhost:${env.PORT}/api/health`);
  });

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    logger.info(`${signal} recebido. Encerrando servidor...`);
    httpServer.close(() => {
      logger.info('Servidor HTTP encerrado');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // Trata erros não capturados
  process.on('uncaughtException', (err) => {
    logger.error('Exceção não capturada:', err);
    process.exit(1);
  });

  process.on('unhandledRejection', (reason) => {
    logger.error('Promise rejeitada não tratada:', reason);
    process.exit(1);
  });
}

bootstrap();
