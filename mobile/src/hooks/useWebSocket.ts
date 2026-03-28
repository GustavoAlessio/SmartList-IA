import { useEffect } from 'react';
import { socketService } from '../services/socketService';
import { useListaStore } from '../store/listaStore';
import { Item } from '../types';

export function useWebSocket(listaId?: string) {
  const { addItem, updateItem, removeItem } = useListaStore();

  useEffect(() => {
    let mounted = true;

    async function connect() {
      try {
        await socketService.connect();

        if (listaId) {
          socketService.joinLista(listaId);
        }

        // Escuta novos itens (vindos do WhatsApp ou de outro dispositivo)
        socketService.on<{ item: Item }>('item:added', ({ item }) => {
          if (mounted) addItem(item);
        });

        // Escuta atualizações de itens
        socketService.on<{ item: Item }>('item:updated', ({ item }) => {
          if (mounted) updateItem(item);
        });

        // Escuta remoções
        socketService.on<{ itemId: string }>('item:removed', ({ itemId }) => {
          if (mounted) removeItem(itemId);
        });
      } catch (err) {
        console.error('Erro ao conectar WebSocket:', err);
      }
    }

    connect();

    return () => {
      mounted = false;
      socketService.off('item:added');
      socketService.off('item:updated');
      socketService.off('item:removed');
    };
  }, [listaId, addItem, updateItem, removeItem]);

  return {
    isConnected: socketService.isConnected(),
  };
}
