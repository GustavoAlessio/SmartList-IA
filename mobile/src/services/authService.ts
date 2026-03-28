import api from './api';
import { saveToken, removeToken } from './api';
import { User, ApiResponse } from '../types';

export const authService = {
  async register(data: { nome: string; telefone: string; senha: string }): Promise<{
    user: User;
    token: string;
  }> {
    const res = await api.post<ApiResponse<{ user: User; token: string }>>('/auth/register', data);
    const { user, token } = res.data.data!;
    await saveToken(token);
    return { user, token };
  },

  async login(data: { telefone: string; senha: string }): Promise<{
    user: User;
    token: string;
  }> {
    const res = await api.post<ApiResponse<{ user: User; token: string }>>('/auth/login', data);
    const { user, token } = res.data.data!;
    await saveToken(token);
    return { user, token };
  },

  async logout(): Promise<void> {
    await removeToken();
  },

  async getMe(): Promise<User | null> {
    try {
      const res = await api.get<ApiResponse<{ user: User }>>('/auth/me');
      return res.data.data?.user ?? null;
    } catch {
      return null;
    }
  },
};
