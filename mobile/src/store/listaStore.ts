import { create } from 'zustand';
import { Item, Lista, Contagem, User } from '../types';

interface ListaStore {
  // Estado
  user: User | null;
  lista: Lista | null;
  itens: Item[];
  contagem: Contagem;
  isLoading: boolean;
  isAuthenticated: boolean;

  // Ações do usuário
  setUser: (user: User | null) => void;
  setAuthenticated: (value: boolean) => void;

  // Ações da lista
  setLista: (lista: Lista | null) => void;
  setItens: (itens: Item[]) => void;
  setContagem: (contagem: Contagem) => void;
  setLoading: (loading: boolean) => void;

  // Ações de itens (atualizações em tempo real)
  addItem: (item: Item) => void;
  updateItem: (item: Item) => void;
  removeItem: (itemId: string) => void;

  // Reset
  reset: () => void;
}

const initialState = {
  user: null,
  lista: null,
  itens: [],
  contagem: { total: 0, comprados: 0 },
  isLoading: false,
  isAuthenticated: false,
};

export const useListaStore = create<ListaStore>((set) => ({
  ...initialState,

  setUser: (user) => set({ user }),
  setAuthenticated: (isAuthenticated) => set({ isAuthenticated }),
  setLista: (lista) => set({ lista }),
  setItens: (itens) => set({ itens }),
  setContagem: (contagem) => set({ contagem }),
  setLoading: (isLoading) => set({ isLoading }),

  addItem: (item) =>
    set((state) => {
      // Verifica se o item já existe (pode vir do WhatsApp)
      const idx = state.itens.findIndex((i) => i._id === item._id);
      if (idx !== -1) {
        // Atualiza item existente
        const novosItens = [...state.itens];
        novosItens[idx] = item;
        return {
          itens: novosItens,
          contagem: calcularContagem(novosItens),
        };
      }
      const novosItens = [item, ...state.itens];
      return {
        itens: novosItens,
        contagem: calcularContagem(novosItens),
      };
    }),

  updateItem: (item) =>
    set((state) => {
      const novosItens = state.itens.map((i) => (i._id === item._id ? item : i));
      return {
        itens: novosItens,
        contagem: calcularContagem(novosItens),
      };
    }),

  removeItem: (itemId) =>
    set((state) => {
      const novosItens = state.itens.filter((i) => i._id !== itemId);
      return {
        itens: novosItens,
        contagem: calcularContagem(novosItens),
      };
    }),

  reset: () => set(initialState),
}));

function calcularContagem(itens: Item[]): Contagem {
  return {
    total: itens.length,
    comprados: itens.filter((i) => i.comprado).length,
  };
}
