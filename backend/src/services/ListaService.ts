import { listaRepository } from '../repositories/ListaRepository';
import { itemRepository } from '../repositories/ItemRepository';
import { IListaDocument } from '../models/Lista';

export class ListaService {
  async criarLista(userId: string, nome?: string): Promise<IListaDocument> {
    return listaRepository.create({ userId, nome });
  }

  async buscarListas(userId: string): Promise<IListaDocument[]> {
    return listaRepository.findByUserId(userId);
  }

  async getListaAtiva(userId: string): Promise<IListaDocument | null> {
    return listaRepository.getAtiva(userId);
  }

  async getOuCriarListaAtiva(userId: string): Promise<IListaDocument> {
    return listaRepository.getOuCriarAtiva(userId);
  }

  async getListaComItens(listaId: string): Promise<{
    lista: IListaDocument | null;
    itens: Awaited<ReturnType<typeof itemRepository.findByListaId>>;
    contagem: Awaited<ReturnType<typeof itemRepository.countByListaId>>;
  }> {
    const [lista, itens, contagem] = await Promise.all([
      listaRepository.findById(listaId),
      itemRepository.findByListaId(listaId),
      itemRepository.countByListaId(listaId),
    ]);
    return { lista, itens, contagem };
  }

  async encerrarLista(listaId: string): Promise<IListaDocument | null> {
    return listaRepository.deactivate(listaId);
  }
}

export const listaService = new ListaService();
