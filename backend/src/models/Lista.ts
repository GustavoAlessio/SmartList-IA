import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IListaDocument extends Document {
  userId: Types.ObjectId;
  nome: string;
  ativa: boolean;
  criadaEm: Date;
}

const ListaSchema = new Schema<IListaDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'userId é obrigatório'],
      index: true,
    },
    nome: {
      type: String,
      required: [true, 'Nome da lista é obrigatório'],
      trim: true,
      default: 'Minha Lista',
      maxlength: [100, 'Nome deve ter no máximo 100 caracteres'],
    },
    ativa: {
      type: Boolean,
      default: true,
    },
    criadaEm: {
      type: Date,
      default: Date.now,
    },
  },
  {
    versionKey: false,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual: total de itens (populado ao fazer aggregate)
ListaSchema.virtual('itens', {
  ref: 'Item',
  localField: '_id',
  foreignField: 'listaId',
});

// Índices compostos para queries eficientes
ListaSchema.index({ userId: 1, ativa: 1 });
ListaSchema.index({ userId: 1, criadaEm: -1 });

export const Lista = mongoose.model<IListaDocument>('Lista', ListaSchema);
