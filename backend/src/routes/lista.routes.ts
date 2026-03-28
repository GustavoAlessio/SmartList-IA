import { Router } from 'express';
import { listaController } from '../controllers/ListaController';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validate } from '../middlewares/validate.middleware';
import { z } from 'zod';

const router = Router();

// Todas as rotas de lista exigem autenticação
router.use(authMiddleware);

const criarListaSchema = z.object({
  body: z.object({
    nome: z.string().max(100).optional(),
  }),
});

router.get('/', listaController.listar.bind(listaController));
router.get('/ativa', listaController.ativa.bind(listaController));
router.get('/:id', listaController.detalhes.bind(listaController));
router.post('/', validate(criarListaSchema), listaController.criar.bind(listaController));

export default router;
