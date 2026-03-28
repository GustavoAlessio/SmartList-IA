import { Item, IItemDocument } from '../models/Item';

export class ItemRepository {
  async findById(id: string): Promise<IItemDocument | null> {
    return Item.findById(id);
  }

  async findByListaId(listaId: string): Promise<IItemDocument[]> {
    return Item.find({ listaId }).sort({ criadoEm: -1 });
  }

  async findByListaIdENome(listaId: string, nome: string): Promise<IItemDocument | null> {
    return Item.findOne({ listaId, nome: nome.toLowerCase() });
  }

  async create(data: {
    listaId: string;
    nome: string;
    quantidade: number;
    unidade?: string;
  }): Promise<IItemDocument> {
    const item = new Item({
      ...data,
      nome: data.nome.toLowerCase(),
    });
    return item.save();
  }

  // Incrementa quantidade se item já existir, caso contrário cria novo
  async upsert(data: {
    listaId: string;
    nome: string;
    quantidade: number;
    unidade?: string;
  }): Promise<IItemDocument> {
    const nomeLower = data.nome.toLowerCase();
    const existente = await this.findByListaIdENome(data.listaId, nomeLower);

    if (existente) {
      existente.quantidade += data.quantidade;
      existente.comprado = false; // Reativa se estava comprado
      return existente.save();
    }

    return this.create({ ...data, nome: nomeLower });
  }

  async updateById(
    id: string,
    data: Partial<{ nome: string; quantidade: number; unidade: string; comprado: boolean }>
  ): Promise<IItemDocument | null> {
    return Item.findByIdAndUpdate(id, data, { new: true, runValidators: true });
  }

  async markAsComprado(id: string, comprado: boolean): Promise<IItemDocument | null> {
    return Item.findByIdAndUpdate(id, { comprado }, { new: true });
  }

  async deleteById(id: string): Promise<IItemDocument | null> {
    return Item.findByIdAndDelete(id);
  }

  async deleteByListaId(listaId: string): Promise<void> {
    await Item.deleteMany({ listaId });
  }

  async countByListaId(listaId: string): Promise<{ total: number; comprados: number }> {
    const [total, comprados] = await Promise.all([
      Item.countDocuments({ listaId }),
      Item.countDocuments({ listaId, comprado: true }),
    ]);
    return { total, comprados };
  }
}

export const itemRepository = new ItemRepository();
