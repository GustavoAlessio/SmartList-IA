import { itemRepository } from '../repositories/ItemRepository';
import { listaRepository } from '../repositories/ListaRepository';
import { IItemDocument } from '../models/Item';
import { ParsedItem } from '../types';
import { parseMessage } from '../modules/nlp/parser';

export class ItemService {
  /**
   * Adiciona um item via texto (NLP) ou dados estruturados
   */
  async adicionarItem(data: {
    listaId: string;
    nome?: string;
    quantidade?: number;
    unidade?: string;
    texto?: string; // Texto livre para NLP
  }): Promise<IItemDocument[]> {
    // Verifica se a lista existe
    const lista = await listaRepository.findById(data.listaId);
    if (!lista) {
      throw new Error('Lista não encontrada');
    }

    // Se veio texto livre, usa NLP para parsear
    if (data.texto) {
      const itensParseados = parseMessage(data.texto);
      if (itensParseados.length === 0) {
        throw new Error('Não foi possível interpretar o texto informado');
      }

      const itensAdicionados: IItemDocument[] = [];
      for (const parsed of itensParseados) {
        const item = await itemRepository.upsert({
          listaId: data.listaId,
          nome: parsed.nome,
          quantidade: parsed.quantidade,
          unidade: parsed.unidade,
        });
        itensAdicionados.push(item);
      }
      return itensAdicionados;
    }

    // Dados estruturados
    if (!data.nome) {
      throw new Error('Nome do item é obrigatório');
    }

    const item = await itemRepository.upsert({
      listaId: data.listaId,
      nome: data.nome,
      quantidade: data.quantidade ?? 1,
      unidade: data.unidade,
    });

    return [item];
  }

  /**
   * Adiciona múltiplos itens parseados (uso interno do WhatsApp)
   */
  async adicionarItensParseados(
    listaId: string,
    itensParseados: ParsedItem[]
  ): Promise<IItemDocument[]> {
    const itensAdicionados: IItemDocument[] = [];

    for (const parsed of itensParseados) {
      const item = await itemRepository.upsert({
        listaId,
        nome: parsed.nome,
        quantidade: parsed.quantidade,
        unidade: parsed.unidade,
      });
      itensAdicionados.push(item);
    }

    return itensAdicionados;
  }

  async atualizarItem(
    itemId: string,
    userId: string,
    data: Partial<{ nome: string; quantidade: number; unidade: string; comprado: boolean }>
  ): Promise<IItemDocument> {
    const item = await itemRepository.findById(itemId);
    if (!item) {
      throw new Error('Item não encontrado');
    }

    // Verifica se o item pertence a uma lista do usuário
    const lista = await listaRepository.findById(item.listaId.toString());
    if (!lista || lista.userId.toString() !== userId) {
      throw new Error('Sem permissão para editar este item');
    }

    const atualizado = await itemRepository.updateById(itemId, data);
    if (!atualizado) {
      throw new Error('Erro ao atualizar item');
    }

    return atualizado;
  }

  async removerItem(itemId: string, userId: string): Promise<void> {
    const item = await itemRepository.findById(itemId);
    if (!item) {
      throw new Error('Item não encontrado');
    }

    const lista = await listaRepository.findById(item.listaId.toString());
    if (!lista || lista.userId.toString() !== userId) {
      throw new Error('Sem permissão para remover este item');
    }

    await itemRepository.deleteById(itemId);
  }

  async marcarComprado(
    itemId: string,
    userId: string,
    comprado: boolean
  ): Promise<IItemDocument> {
    const item = await itemRepository.findById(itemId);
    if (!item) throw new Error('Item não encontrado');

    const lista = await listaRepository.findById(item.listaId.toString());
    if (!lista || lista.userId.toString() !== userId) {
      throw new Error('Sem permissão');
    }

    const atualizado = await itemRepository.markAsComprado(itemId, comprado);
    if (!atualizado) throw new Error('Erro ao atualizar item');

    return atualizado;
  }

  async listarItens(listaId: string): Promise<IItemDocument[]> {
    return itemRepository.findByListaId(listaId);
  }
}

export const itemService = new ItemService();
