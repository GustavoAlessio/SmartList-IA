import { Server as HttpServer } from 'http';
import { Server as SocketIOServer, Socket } from 'socket.io';
import { authService } from '../services/AuthService';
import { logger } from '../config/logger';
import { env } from '../config/env';

let io: SocketIOServer | null = null;

export function initializeSocket(httpServer: HttpServer): SocketIOServer {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: env.CORS_ORIGINS.split(','),
      methods: ['GET', 'POST'],
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  // Middleware de autenticação JWT no handshake
  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token) {
      logger.warn(`Socket sem token: ${socket.id}`);
      return next(new Error('Token de autenticação não fornecido'));
    }

    try {
      const payload = authService.verifyToken(token);
      (socket as any).userId = payload.userId;
      next();
    } catch {
      logger.warn(`Socket com token inválido: ${socket.id}`);
      next(new Error('Token inválido'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const userId = (socket as any).userId as string;
    logger.info(`✅ Socket conectado: ${socket.id} (userId: ${userId})`);

    // Entra no room do usuário para receber atualizações da lista
    socket.join(`lista:${userId}`);

    // Evento: cliente solicita entrar em room de lista específica
    socket.on('join:lista', (listaId: string) => {
      socket.join(`lista_detail:${listaId}`);
      logger.debug(`Socket ${socket.id} entrou no room lista_detail:${listaId}`);
    });

    socket.on('disconnect', (reason) => {
      logger.info(`Socket desconectado: ${socket.id} — ${reason}`);
    });

    socket.on('error', (error) => {
      logger.error(`Erro no socket ${socket.id}:`, error);
    });
  });

  logger.info('✅ Socket.IO inicializado');
  return io;
}

/**
 * Retorna a instância do servidor Socket.IO.
 * Usada por controllers e services para emitir eventos.
 */
export function getSocketServer(): SocketIOServer | null {
  return io;
}

/**
 * Emite um evento para todos os sockets do usuário (usado pelo WhatsApp Service)
 */
export function emitToUser(userId: string, event: string, data: unknown): void {
  if (!io) {
    logger.warn('Socket.IO não inicializado ao tentar emitir evento');
    return;
  }
  io.to(`lista:${userId}`).emit(event, data);
  logger.debug(`Evento "${event}" emitido para userId:${userId}`);
}
