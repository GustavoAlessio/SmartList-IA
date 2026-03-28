import { Request } from 'express';
import { Types } from 'mongoose';

// Extensão do Request do Express com userId autenticado
export interface AuthRequest extends Request {
  userId?: string;
}

// Tipos de domínio
export interface IUser {
  _id: Types.ObjectId;
  nome: string;
  telefone: string;
  senha: string;
  criadoEm: Date;
}

export interface ILista {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  nome: string;
  ativa: boolean;
  criadaEm: Date;
}

export interface IItem {
  _id: Types.ObjectId;
  listaId: Types.ObjectId;
  nome: string;
  quantidade: number;
  unidade?: string;
  comprado: boolean;
  criadoEm: Date;
}

// Resposta padrão da API
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Payload do JWT
export interface JwtPayload {
  userId: string;
  iat?: number;
  exp?: number;
}

// Item parseado pelo NLP
export interface ParsedItem {
  quantidade: number;
  nome: string;
  unidade?: string;
  original: string;
}
