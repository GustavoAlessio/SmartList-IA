import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { userRepository } from '../repositories/UserRepository';
import { IUserDocument } from '../models/User';
import { JwtPayload } from '../types';

export class AuthService {
  async register(data: {
    nome: string;
    telefone: string;
    senha: string;
  }): Promise<{ user: IUserDocument; token: string }> {
    // Verifica se telefone já está em uso
    const existente = await userRepository.findByTelefone(data.telefone);
    if (existente) {
      throw new Error('Telefone já cadastrado');
    }

    const user = await userRepository.create(data);
    const token = this.generateToken(user._id.toString());

    return { user, token };
  }

  async login(data: {
    telefone: string;
    senha: string;
  }): Promise<{ user: IUserDocument; token: string }> {
    const user = await userRepository.findByTelefoneComSenha(data.telefone);
    if (!user) {
      throw new Error('Credenciais inválidas');
    }

    const senhaValida = await user.compararSenha(data.senha);
    if (!senhaValida) {
      throw new Error('Credenciais inválidas');
    }

    const token = this.generateToken(user._id.toString());
    return { user, token };
  }

  generateToken(userId: string): string {
    return jwt.sign({ userId }, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    });
  }

  verifyToken(token: string): JwtPayload {
    try {
      return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    } catch {
      throw new Error('Token inválido ou expirado');
    }
  }
}

export const authService = new AuthService();
