import { Router, Request, Response } from 'express';
import authRoutes from './auth.routes';
import listaRoutes from './lista.routes';
import itemRoutes from './item.routes';

const router = Router();

// Health check
router.get('/health', (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'SmartList AI API está funcionando',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  });
});

router.use('/auth', authRoutes);
router.use('/listas', listaRoutes);
router.use('/itens', itemRoutes);

export default router;
