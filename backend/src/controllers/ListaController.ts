import { Response } from 'express';
import { listaService } from '../services/ListaService';
import { AuthRequest } from '../types';
import { logger } from '../config/logger';

export class ListaController {
  async listar(req: AuthRequest, res: Response): Promise<void> {
    try {
      const listas = await listaService.buscarListas(req.userId!);
      res.json({ success: true, data: { listas } });
    } catch (error) {
      logger.error('Erro ao listar listas:', error);
      res.status(500).json({ success: false, error: 'Erro ao buscar listas' });
    }
  }

  async criar(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { nome } = req.body;
      const lista = await listaService.criarLista(req.userId!, nome);
      res.status(201).json({
        success: true,
        data: { lista },
        message: 'Lista criada com sucesso',
      });
    } catch (error) {
      logger.error('Erro ao criar lista:', error);
      res.status(500).json({ success: false, error: 'Erro ao criar lista' });
    }
  }

  async detalhes(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { lista, itens, contagem } = await listaService.getListaComItens(id);

      if (!lista) {
        res.status(404).json({ success: false, error: 'Lista não encontrada' });
        return;
      }

      // Verifica ownership
      if (lista.userId.toString() !== req.userId) {
        res.status(403).json({ success: false, error: 'Sem permissão' });
        return;
      }

      res.json({ success: true, data: { lista, itens, contagem } });
    } catch (error) {
      logger.error('Erro ao buscar detalhes da lista:', error);
      res.status(500).json({ success: false, error: 'Erro ao buscar lista' });
    }
  }

  async ativa(req: AuthRequest, res: Response): Promise<void> {
    try {
      const lista = await listaService.getOuCriarListaAtiva(req.userId!);
      const { itens, contagem } = await listaService.getListaComItens(lista._id.toString());
      res.json({ success: true, data: { lista, itens, contagem } });
    } catch (error) {
      logger.error('Erro ao buscar lista ativa:', error);
      res.status(500).json({ success: false, error: 'Erro ao buscar lista ativa' });
    }
  }
}

export const listaController = new ListaController();
