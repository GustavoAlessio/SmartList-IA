import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUserDocument extends Document {
  nome: string;
  telefone: string;
  senha: string;
  criadoEm: Date;
  compararSenha(senha: string): Promise<boolean>;
}

const UserSchema = new Schema<IUserDocument>(
  {
    nome: {
      type: String,
      required: [true, 'Nome é obrigatório'],
      trim: true,
      minlength: [2, 'Nome deve ter no mínimo 2 caracteres'],
      maxlength: [100, 'Nome deve ter no máximo 100 caracteres'],
    },
    telefone: {
      type: String,
      required: [true, 'Telefone é obrigatório'],
      unique: true,
      trim: true,
      // Formato: código do país + DDD + número (ex: 5511999999999)
      match: [/^\d{10,15}$/, 'Telefone deve conter apenas dígitos (10-15 caracteres)'],
    },
    senha: {
      type: String,
      required: [true, 'Senha é obrigatória'],
      minlength: [6, 'Senha deve ter no mínimo 6 caracteres'],
      select: false, // Nunca retorna a senha nas queries por padrão
    },
    criadoEm: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
    toJSON: {
      transform(_, ret) {
        delete ret.senha;
        return ret;
      },
    },
  }
);

// Hash da senha antes de salvar
UserSchema.pre('save', async function (next) {
  if (!this.isModified('senha')) return next();
  this.senha = await bcrypt.hash(this.senha, 12);
  next();
});

// Método para comparar senha
UserSchema.methods.compararSenha = async function (senha: string): Promise<boolean> {
  return bcrypt.compare(senha, this.senha);
};

// Índice no telefone para buscas rápidas
UserSchema.index({ telefone: 1 });

export const User = mongoose.model<IUserDocument>('User', UserSchema);
