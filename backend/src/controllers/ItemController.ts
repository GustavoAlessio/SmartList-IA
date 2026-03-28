import { Response } from 'express';
import { itemService } from '../services/ItemService';
import { AuthRequest } from '../types';
import { logger } from '../config/logger';
import { getSocketServer } from '../websocket/socket';

export class ItemController {
  async adicionar(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { listaId, nome, quantidade, unidade, texto } = req.body;

      const itens = await itemService.adicionarItem({
        listaId,
        nome,
        quantidade,
        unidade,
        texto,
      });

      // Emite evento WebSocket para todos os clients conectados na lista
      const io = getSocketServer();
      if (io) {
        for (const item of itens) {
          io.to(`lista:${req.userId}`).emit('item:added', { item });
        }
      }

      res.status(201).json({
        success: true,
        data: { itens },
        message: `${itens.length} item(s) adicionado(s) com sucesso`,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao adicionar item';
      logger.error('Erro ao adicionar item:', error);
      res.status(400).json({ success: false, error: message });
    }
  }

  async atualizar(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { nome, quantidade, unidade, comprado } = req.body;

      const item = await itemService.atualizarItem(id, req.userId!, {
        nome,
        quantidade,
        unidade,
        comprado,
      });

      // Emite evento WebSocket
      const io = getSocketServer();
      if (io) {
        io.to(`lista:${req.userId}`).emit('item:updated', { item });
      }

      res.json({
        success: true,
        data: { item },
        message: 'Item atualizado com sucesso',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao atualizar item';
      logger.error('Erro ao atualizar item:', error);
      const status = message.includes('não encontrado') ? 404 :
                     message.includes('permissão') ? 403 : 400;
      res.status(status).json({ success: false, error: message });
    }
  }

  async remover(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      await itemService.removerItem(id, req.userId!);

      // Emite evento WebSocket
      const io = getSocketServer();
      if (io) {
        io.to(`lista:${req.userId}`).emit('item:removed', { itemId: id });
      }

      res.json({
        success: true,
        message: 'Item removido com sucesso',
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao remover item';
      logger.error('Erro ao remover item:', error);
      const status = message.includes('não encontrado') ? 404 :
                     message.includes('permissão') ? 403 : 400;
      res.status(status).json({ success: false, error: message });
    }
  }
}

export const itemController = new ItemController();
