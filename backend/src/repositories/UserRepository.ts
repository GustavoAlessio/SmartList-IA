import { User, IUserDocument } from '../models/User';

export class UserRepository {
  async findById(id: string): Promise<IUserDocument | null> {
    return User.findById(id);
  }

  async findByTelefone(telefone: string): Promise<IUserDocument | null> {
    return User.findOne({ telefone });
  }

  // Inclui o campo senha (normalmente excluído)
  async findByTelefoneComSenha(telefone: string): Promise<IUserDocument | null> {
    return User.findOne({ telefone }).select('+senha');
  }

  async create(data: { nome: string; telefone: string; senha: string }): Promise<IUserDocument> {
    const user = new User(data);
    return user.save();
  }

  async findOrCreate(data: { nome: string; telefone: string }): Promise<IUserDocument> {
    const existing = await this.findByTelefone(data.telefone);
    if (existing) return existing;

    // Cria usuário sem senha (via WhatsApp)
    const user = new User({
      ...data,
      // Senha temporária gerada automaticamente para usuários do WhatsApp
      senha: `wa_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    });
    return user.save();
  }
}

export const userRepository = new UserRepository();
