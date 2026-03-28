import { io, Socket } from 'socket.io-client';
import { getToken } from './api';

const SOCKET_URL = process.env.EXPO_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:3000';

let socket: Socket | null = null;

export type SocketEvent = 'item:added' | 'item:updated' | 'item:removed' | 'lista:updated';

export const socketService = {
  async connect(): Promise<Socket> {
    if (socket?.connected) return socket;

    const token = await getToken();

    socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socket.on('connect', () => {
      console.log('✅ Socket conectado:', socket?.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('🔌 Socket desconectado:', reason);
    });

    socket.on('connect_error', (err) => {
      console.error('❌ Erro de conexão socket:', err.message);
    });

    return socket;
  },

  disconnect(): void {
    if (socket) {
      socket.disconnect();
      socket = null;
    }
  },

  on<T = unknown>(event: SocketEvent, callback: (data: T) => void): void {
    socket?.on(event, callback);
  },

  off(event: SocketEvent): void {
    socket?.off(event);
  },

  joinLista(listaId: string): void {
    socket?.emit('join:lista', listaId);
  },

  isConnected(): boolean {
    return socket?.connected ?? false;
  },
};
