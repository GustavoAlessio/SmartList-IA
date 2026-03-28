import { Request, Response, NextFunction } from 'express';
import { z, ZodSchema } from 'zod';

/**
 * Factory de middleware de validação usando schemas Zod.
 * Valida body, params e query conforme o schema fornecido.
 */
export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      const errors = result.error.errors.map((e) => ({
        campo: e.path.join('.'),
        mensagem: e.message,
      }));

      res.status(400).json({
        success: false,
        error: 'Dados inválidos',
        details: errors,
      });
      return;
    }

    // Substitui os dados com os valores validados e transformados pelo Zod
    if (result.data.body !== undefined) req.body = result.data.body;
    if (result.data.params !== undefined) req.params = result.data.params;
    if (result.data.query !== undefined) req.query = result.data.query;

    next();
  };
}
