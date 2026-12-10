import type { NextFunction, Request, Response } from 'express';
import { getDb } from '../db/index.js';
import { HttpError } from '../lib/http.js';
import { clientIp, hashIp } from '../lib/security.js';

/**
 * Limite de requisições guardado no banco (funciona em ambiente serverless,
 * onde a memória não é compartilhada entre instâncias). Janela fixa.
 */
export async function hit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const db = await getDb();
  const rows = await db.query<{ count: number }>(
    `INSERT INTO rate_limits (key, window_start, count) VALUES ($1, now(), 1)
     ON CONFLICT (key) DO UPDATE SET
       count = CASE WHEN rate_limits.window_start < now() - make_interval(secs => $2) THEN 1 ELSE rate_limits.count + 1 END,
       window_start = CASE WHEN rate_limits.window_start < now() - make_interval(secs => $2) THEN now() ELSE rate_limits.window_start END
     RETURNING count`,
    [key, windowSeconds],
  );
  return Number(rows[0]?.count ?? 0) <= limit;
}

export function rateLimit(name: string, limit: number, windowSeconds: number, message?: string) {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      const allowed = await hit(`${name}:${hashIp(clientIp(req))}`, limit, windowSeconds);
      if (!allowed) {
        throw new HttpError(
          429,
          message ?? 'Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente novamente.',
          'limite_excedido',
        );
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}
