import { Lista, IListaDocument } from '../models/Lista';

export class ListaRepository {
  async findById(id: string): Promise<IListaDocument | null> {
    return Lista.findById(id);
  }

  async findByUserId(userId: string): Promise<IListaDocument[]> {
    return Lista.find({ userId }).sort({ criadaEm: -1 });
  }

  // Retorna a lista ativa do usuário (mais recente)
  async getAtiva(userId: string): Promise<IListaDocument | null> {
    return Lista.findOne({ userId, ativa: true }).sort({ criadaEm: -1 });
  }

  async create(data: { userId: string; nome?: string }): Promise<IListaDocument> {
    const lista = new Lista({
      userId: data.userId,
      nome: data.nome || `Lista ${new Date().toLocaleDateString('pt-BR')}`,
    });
    return lista.save();
  }

  async deactivate(id: string): Promise<IListaDocument | null> {
    return Lista.findByIdAndUpdate(id, { ativa: false }, { new: true });
  }

  // Retorna ou cria lista ativa para o usuário (útil para WhatsApp)
  async getOuCriarAtiva(userId: string): Promise<IListaDocument> {
    const listaAtiva = await this.getAtiva(userId);
    if (listaAtiva) return listaAtiva;
    return this.create({ userId });
  }
}

export const listaRepository = new ListaRepository();
