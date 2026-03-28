import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IItemDocument extends Document {
  listaId: Types.ObjectId;
  nome: string;
  quantidade: number;
  unidade?: string;
  comprado: boolean;
  criadoEm: Date;
}

const ItemSchema = new Schema<IItemDocument>(
  {
    listaId: {
      type: Schema.Types.ObjectId,
      ref: 'Lista',
      required: [true, 'listaId é obrigatório'],
      index: true,
    },
    nome: {
      type: String,
      required: [true, 'Nome do item é obrigatório'],
      trim: true,
      lowercase: true,
      maxlength: [200, 'Nome deve ter no máximo 200 caracteres'],
    },
    quantidade: {
      type: Number,
      required: [true, 'Quantidade é obrigatória'],
      min: [0.1, 'Quantidade deve ser maior que 0'],
      default: 1,
    },
    unidade: {
      type: String,
      trim: true,
      maxlength: [20, 'Unidade deve ter no máximo 20 caracteres'],
    },
    comprado: {
      type: Boolean,
      default: false,
    },
    criadoEm: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
  }
);

// Índices para queries eficientes
ItemSchema.index({ listaId: 1, nome: 1 });
ItemSchema.index({ listaId: 1, comprado: 1 });
ItemSchema.index({ listaId: 1, criadoEm: -1 });

export const Item = mongoose.model<IItemDocument>('Item', ItemSchema);
