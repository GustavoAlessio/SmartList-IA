import { useCallback, useEffect } from 'react';
import { listaService } from '../services/listaService';
import { useListaStore } from '../store/listaStore';

export function useLista() {
  const {
    lista,
    itens,
    contagem,
    isLoading,
    setLista,
    setItens,
    setContagem,
    setLoading,
    addItem,
    updateItem,
    removeItem,
  } = useListaStore();

  const carregarListaAtiva = useCallback(async () => {
    setLoading(true);
    try {
      const { lista, itens, contagem } = await listaService.getListaAtiva();
      setLista(lista);
      setItens(itens);
      setContagem(contagem);
    } catch (err) {
      console.error('Erro ao carregar lista:', err);
    } finally {
      setLoading(false);
    }
  }, [setLista, setItens, setContagem, setLoading]);

  const adicionarItem = useCallback(
    async (params: { texto?: string; nome?: string; quantidade?: number }) => {
      if (!lista) return;

      try {
        const novosItens = await listaService.adicionarItem({
          listaId: lista._id,
          ...params,
        });
        novosItens.forEach((item) => addItem(item));
        return novosItens;
      } catch (err) {
        console.error('Erro ao adicionar item:', err);
        throw err;
      }
    },
    [lista, addItem]
  );

  const marcarComprado = useCallback(
    async (itemId: string, comprado: boolean) => {
      try {
        const itemAtualizado = await listaService.marcarComprado(itemId, comprado);
        updateItem(itemAtualizado);
        return itemAtualizado;
      } catch (err) {
        console.error('Erro ao marcar comprado:', err);
        throw err;
      }
    },
    [updateItem]
  );

  const removerItem = useCallback(
    async (itemId: string) => {
      try {
        await listaService.removerItem(itemId);
        removeItem(itemId);
      } catch (err) {
        console.error('Erro ao remover item:', err);
        throw err;
      }
    },
    [removeItem]
  );

  const atualizarQuantidade = useCallback(
    async (itemId: string, quantidade: number) => {
      try {
        const itemAtualizado = await listaService.atualizarItem(itemId, { quantidade });
        updateItem(itemAtualizado);
        return itemAtualizado;
      } catch (err) {
        console.error('Erro ao atualizar quantidade:', err);
        throw err;
      }
    },
    [updateItem]
  );

  return {
    lista,
    itens,
    contagem,
    isLoading,
    carregarListaAtiva,
    adicionarItem,
    marcarComprado,
    removerItem,
    atualizarQuantidade,
  };
}
