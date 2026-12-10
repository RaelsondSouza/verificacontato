import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { getDb } from '../db/index.js';
import { HttpError } from '../lib/http.js';

export const SESSION_COOKIE = 'vc_admin';
const SESSION_HOURS = 8;

export interface AdminSession {
  id: number;
  email: string;
  role: 'admin' | 'moderator';
}

declare module 'express-serve-static-core' {
  interface Request {
    admin?: AdminSession;
  }
}

export function issueSession(res: Response, admin: AdminSession) {
  const token = jwt.sign({ sub: String(admin.id), role: admin.role }, config.sessionSecret, {
    expiresIn: `${SESSION_HOURS}h`,
    audience: 'verificacontato-admin',
  });
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: 'strict',
    path: '/api',
    maxAge: SESSION_HOURS * 3600 * 1000,
  });
}

export function clearSession(res: Response) {
  res.clearCookie(SESSION_COOKIE, { path: '/api', httpOnly: true, sameSite: 'strict', secure: config.isProduction });
}

/** Exige sessão administrativa válida e usuário ainda ativo no banco. */
export async function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.[SESSION_COOKIE];
    if (!token) throw new HttpError(401, 'Faça login para continuar.', 'nao_autenticado');
    let payload: jwt.JwtPayload;
    try {
      payload = jwt.verify(token, config.sessionSecret, { audience: 'verificacontato-admin' }) as jwt.JwtPayload;
    } catch {
      throw new HttpError(401, 'Sua sessão expirou. Faça login novamente.', 'sessao_expirada');
    }
    const db = await getDb();
    const rows = await db.query<AdminSession & { is_active: boolean }>(
      'SELECT id, email, role, is_active FROM admin_users WHERE id = $1',
      [Number(payload.sub)],
    );
    const user = rows[0];
    if (!user || !user.is_active) throw new HttpError(401, 'Acesso não autorizado.', 'nao_autenticado');
    req.admin = { id: user.id, email: user.email, role: user.role };
    next();
  } catch (err) {
    next(err);
  }
}

export function requireRole(role: 'admin') {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (req.admin?.role !== role) {
      next(new HttpError(403, 'Seu perfil não tem permissão para esta ação.', 'sem_permissao'));
      return;
    }
    next();
  };
}

/**
 * Proteção CSRF: requisições que alteram dados precisam do cabeçalho personalizado
 * (navegadores não o enviam em formulários de outros sites) e de origem permitida.
 * Combinado com cookie SameSite=Strict.
 */
export function csrfGuard(req: Request, _res: Response, next: NextFunction) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  if (req.get('x-requested-with') !== 'VerificaContato') {
    return next(new HttpError(403, 'Requisição não permitida.', 'csrf'));
  }
  const origin = req.get('origin');
  if (origin) {
    const host = req.get('host');
    let ok = false;
    try {
      ok = new URL(origin).host === host || config.allowedOrigins.includes(origin);
    } catch {
      ok = false;
    }
    if (!ok) return next(new HttpError(403, 'Origem não permitida.', 'origem'));
  }
  next();
}
