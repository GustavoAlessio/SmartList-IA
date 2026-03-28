export interface User {
  _id: string;
  nome: string;
  telefone: string;
  criadoEm: string;
}

export interface Lista {
  _id: string;
  userId: string;
  nome: string;
  ativa: boolean;
  criadaEm: string;
}

export interface Item {
  _id: string;
  listaId: string;
  nome: string;
  quantidade: number;
  unidade?: string;
  comprado: boolean;
  criadoEm: string;
}

export interface Contagem {
  total: number;
  comprados: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Stack Navigator params
export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
  History: undefined;
};
