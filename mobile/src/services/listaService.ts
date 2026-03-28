import api from './api';
import { Lista, Item, Contagem, ApiResponse } from '../types';

interface ListaComItens {
  lista: Lista;
  itens: Item[];
  contagem: Contagem;
}

export const listaService = {
  async getListas(): Promise<Lista[]> {
    const res = await api.get<ApiResponse<{ listas: Lista[] }>>('/listas');
    return res.data.data?.listas ?? [];
  },

  async getListaAtiva(): Promise<ListaComItens> {
    const res = await api.get<ApiResponse<ListaComItens>>('/listas/ativa');
    return res.data.data!;
  },

  async criarLista(nome?: string): Promise<Lista> {
    const res = await api.post<ApiResponse<{ lista: Lista }>>('/listas', { nome });
    return res.data.data!.lista;
  },

  async getListaComItens(listaId: string): Promise<ListaComItens> {
    const res = await api.get<ApiResponse<ListaComItens>>(`/listas/${listaId}`);
    return res.data.data!;
  },

  async adicionarItem(params: {
    listaId: string;
    texto?: string;
    nome?: string;
    quantidade?: number;
    unidade?: string;
  }): Promise<Item[]> {
    const res = await api.post<ApiResponse<{ itens: Item[] }>>('/itens', params);
    return res.data.data?.itens ?? [];
  },

  async atualizarItem(
    itemId: string,
    data: Partial<{ nome: string; quantidade: number; comprado: boolean }>
  ): Promise<Item> {
    const res = await api.patch<ApiResponse<{ item: Item }>>(`/itens/${itemId}`, data);
    return res.data.data!.item;
  },

  async removerItem(itemId: string): Promise<void> {
    await api.delete(`/itens/${itemId}`);
  },

  async marcarComprado(itemId: string, comprado: boolean): Promise<Item> {
    return this.atualizarItem(itemId, { comprado });
  },
};
