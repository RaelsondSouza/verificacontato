import type { NextFunction, Request, Response } from 'express';
import { z } from 'zod';

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public code = 'erro',
    public details?: unknown,
  ) {
    super(message);
  }
}

export function parseBody<T extends z.ZodType>(schema: T, data: unknown): z.infer<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    const first = result.error.issues[0];
    throw new HttpError(400, first?.message || 'Dados inválidos.', 'validacao', {
      campo: first?.path.join('.'),
    });
  }
  return result.data;
}

export function notFound(_req: Request, _res: Response, next: NextFunction) {
  next(new HttpError(404, 'Endereço não encontrado.', 'nao_encontrado'));
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) {
    res.status(err.status).json({ erro: err.message, codigo: err.code, detalhes: err.details });
    return;
  }
  if (err && typeof err === 'object' && 'type' in err && (err as any).type === 'entity.too.large') {
    res.status(413).json({ erro: 'Os dados enviados são grandes demais.', codigo: 'muito_grande' });
    return;
  }
  if (err && typeof err === 'object' && 'type' in err && (err as any).type === 'entity.parse.failed') {
    res.status(400).json({ erro: 'Não foi possível ler os dados enviados.', codigo: 'json_invalido' });
    return;
  }
  // Log sem dados do usuário: apenas a mensagem técnica.
  console.error('[erro]', err instanceof Error ? err.message : 'erro desconhecido');
  res.status(500).json({
    erro: 'Tivemos um problema no servidor. Tente novamente em alguns minutos.',
    codigo: 'erro_interno',
  });
}
