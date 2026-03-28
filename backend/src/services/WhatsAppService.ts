import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  WASocket,
  proto,
} from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import path from 'path';
import fs from 'fs';
import { env } from '../config/env';
import { logger } from '../config/logger';
import { userRepository } from '../repositories/UserRepository';
import { listaRepository } from '../repositories/ListaRepository';
import { itemService } from './ItemService';
import { parseMessage, formatConfirmation } from '../modules/nlp/parser';

// Referência ao servidor Socket.IO (injetada após inicialização)
let socketEmitter: ((userId: string, event: string, data: unknown) => void) | null = null;

export function setSocketEmitter(
  emitter: (userId: string, event: string, data: unknown) => void
): void {
  socketEmitter = emitter;
}

export class WhatsAppService {
  private socket: WASocket | null = null;
  private reconnectAttempts = 0;
  private readonly maxReconnectAttempts = 5;

  async initialize(): Promise<void> {
    const sessionPath = path.resolve(env.WHATSAPP_SESSION_PATH);

    // Garante que o diretório de sessão existe
    if (!fs.existsSync(sessionPath)) {
      fs.mkdirSync(sessionPath, { recursive: true });
    }

    await this.connect(sessionPath);
  }

  private async connect(sessionPath: string): Promise<void> {
    try {
      const { state, saveCreds } = await useMultiFileAuthState(sessionPath);
      const { version } = await fetchLatestBaileysVersion();

      logger.info(`Baileys versão: ${version.join('.')}`);

      this.socket = makeWASocket({
        version,
        auth: {
          creds: state.creds,
          keys: makeCacheableSignalKeyStore(state.keys, logger as any),
        },
        printQRInTerminal: true,
        logger: logger as any,
        generateHighQualityLinkPreview: false,
        // Configurações para evitar ban
        markOnlineOnConnect: false,
        syncFullHistory: false,
      });

      // Salva credenciais sempre que atualizadas
      this.socket.ev.on('creds.update', saveCreds);

      // Gerencia conexão
      this.socket.ev.on('connection.update', (update) => {
        this.handleConnectionUpdate(update, sessionPath);
      });

      // Processa mensagens recebidas
      this.socket.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify') return;

        for (const message of messages) {
          if (!message.key.fromMe) {
            await this.processMessage(message);
          }
        }
      });

      logger.info('✅ WhatsApp Service iniciado');
    } catch (error) {
      logger.error('Erro ao iniciar WhatsApp:', error);
      throw error;
    }
  }

  private handleConnectionUpdate(
    update: { connection?: string; lastDisconnect?: { error: Error }; qr?: string },
    sessionPath: string
  ): void {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      logger.info('📱 QR Code gerado. Escaneie com o WhatsApp:');
    }

    if (connection === 'close') {
      const error = (lastDisconnect?.error as Boom)?.output?.statusCode;
      const shouldReconnect = error !== DisconnectReason.loggedOut;

      logger.warn(`Conexão WhatsApp encerrada. Código: ${error}`);

      if (shouldReconnect && this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++;
        const delay = Math.min(1000 * 2 ** this.reconnectAttempts, 30000);
        logger.info(`Reconectando em ${delay}ms (tentativa ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
        setTimeout(() => this.connect(sessionPath), delay);
      } else if (error === DisconnectReason.loggedOut) {
        logger.warn('WhatsApp deslogado. Delete a sessão e reinicie.');
      }
    }

    if (connection === 'open') {
      this.reconnectAttempts = 0;
      logger.info('✅ WhatsApp conectado!');
    }
  }

  private async processMessage(message: proto.IWebMessageInfo): Promise<void> {
    try {
      // Extrai texto da mensagem (suporta texto simples e resposta)
      const texto =
        message.message?.conversation ||
        message.message?.extendedTextMessage?.text ||
        '';

      if (!texto || texto.trim().length === 0) return;

      // Extrai número de telefone (remove @s.whatsapp.net)
      const telefone = message.key.remoteJid?.replace('@s.whatsapp.net', '') || '';
      if (!telefone) return;

      logger.info(`📩 Mensagem de ${telefone}: "${texto}"`);

      // Comandos especiais
      if (await this.handleCommand(telefone, texto)) return;

      // Parseia a mensagem com NLP
      const itensParseados = parseMessage(texto);

      if (itensParseados.length === 0) {
        await this.sendMessage(
          telefone,
          '❓ Não entendi. Tente:\n• "2 maçãs"\n• "uma dúzia de ovos"\n• "meia dúzia de laranjas"\n• Digite /ajuda para ver os comandos'
        );
        return;
      }

      // Busca ou cria usuário pelo telefone
      const user = await userRepository.findOrCreate({
        nome: `Usuário ${telefone.slice(-4)}`,
        telefone,
      });

      // Busca ou cria lista ativa
      const lista = await listaRepository.getOuCriarAtiva(user._id.toString());

      // Adiciona os itens
      const itensAdicionados = await itemService.adicionarItensParseados(
        lista._id.toString(),
        itensParseados
      );

      // Emite evento WebSocket para atualizar o app em tempo real
      if (socketEmitter) {
        for (const item of itensAdicionados) {
          socketEmitter(user._id.toString(), 'item:added', { item });
        }
      }

      // Responde ao usuário no WhatsApp
      const confirmacao = formatConfirmation(itensParseados);
      await this.sendMessage(telefone, confirmacao);

      logger.info(`✅ ${itensParseados.length} item(s) adicionado(s) para ${telefone}`);
    } catch (error) {
      logger.error('Erro ao processar mensagem WhatsApp:', error);
    }
  }

  private async handleCommand(telefone: string, texto: string): Promise<boolean> {
    const cmd = texto.trim().toLowerCase();

    if (cmd === '/ajuda' || cmd === '/help') {
      await this.sendMessage(
        telefone,
        '🛒 *SmartList AI* — Comandos:\n\n' +
        '📝 *Adicionar item:* Envie o item diretamente\n' +
        '  Ex: "2 maçãs", "uma dúzia de ovos"\n\n' +
        '📋 */lista* — Ver itens da lista\n' +
        '🗑️ */limpar* — Limpar lista\n' +
        '❓ */ajuda* — Ver este menu'
      );
      return true;
    }

    if (cmd === '/lista' || cmd === '/ver') {
      const user = await userRepository.findByTelefone(telefone);
      if (!user) {
        await this.sendMessage(telefone, '❌ Você não tem lista ainda. Envie um item para começar!');
        return true;
      }

      const lista = await listaRepository.getAtiva(user._id.toString());
      if (!lista) {
        await this.sendMessage(telefone, '📋 Sua lista está vazia. Envie um item para começar!');
        return true;
      }

      const { default: ItemModel } = await import('../models/Item');
      const itens = await ItemModel.find({ listaId: lista._id }).sort({ criadoEm: 1 });

      if (itens.length === 0) {
        await this.sendMessage(telefone, '📋 Sua lista está vazia.');
        return true;
      }

      const linhas = itens.map(
        (item, i) =>
          `${item.comprado ? '✅' : '⬜'} ${i + 1}. ${item.quantidade}x ${item.nome}`
      );

      await this.sendMessage(
        telefone,
        `📋 *Sua Lista de Compras:*\n\n${linhas.join('\n')}`
      );
      return true;
    }

    if (cmd === '/limpar' || cmd === '/clear') {
      const user = await userRepository.findByTelefone(telefone);
      if (user) {
        const lista = await listaRepository.getAtiva(user._id.toString());
        if (lista) {
          const { default: ItemModel } = await import('../models/Item');
          await ItemModel.deleteMany({ listaId: lista._id });
          await this.sendMessage(telefone, '🗑️ Lista limpa com sucesso!');
          return true;
        }
      }
      await this.sendMessage(telefone, '❌ Você não tem lista ativa.');
      return true;
    }

    return false;
  }

  async sendMessage(telefone: string, texto: string): Promise<void> {
    if (!this.socket) {
      logger.warn('WhatsApp socket não inicializado');
      return;
    }

    try {
      const jid = `${telefone}@s.whatsapp.net`;
      await this.socket.sendMessage(jid, { text: texto });
    } catch (error) {
      logger.error(`Erro ao enviar mensagem para ${telefone}:`, error);
    }
  }

  isConnected(): boolean {
    return this.socket !== null;
  }
}

export const whatsAppService = new WhatsAppService();
