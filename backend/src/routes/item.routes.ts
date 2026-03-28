import { Router } from 'express';
import { itemController } from '../controllers/ItemController';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { z } from 'zod';

const router = Router();

router.use(authMiddleware);

const adicionarItemSchema = z.object({
  body: z
    .object({
      listaId: z.string().length(24, 'listaId inválido'),
      nome: z.string().min(1).max(200).optional(),
      quantidade: z.number().positive().optional(),
      unidade: z.string().max(20).optional(),
      texto: z.string().min(1).max(500).optional(),
    })
    .refine((data) => data.nome || data.texto, {
      message: 'Informe "nome" ou "texto" para adicionar o item',
    }),
});

const atualizarItemSchema = z.object({
  body: z.object({
    nome: z.string().min(1).max(200).optional(),
    quantidade: z.number().positive().optional(),
    unidade: z.string().max(20).optional(),
    comprado: z.boolean().optional(),
  }),
  params: z.object({
    id: z.string().length(24, 'ID inválido'),
  }),
});

router.post('/', validate(adicionarItemSchema), itemController.adicionar.bind(itemController));
router.patch('/:id', validate(atualizarItemSchema), itemController.atualizar.bind(itemController));
router.delete('/:id', itemController.remover.bind(itemController));

export default router;
