import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcryptjs';
import { config } from './config.js';
import { getDb } from './db/index.js';
import { errorHandler, notFound, HttpError } from './lib/http.js';
import { csrfGuard } from './middleware/auth.js';
import { rateLimit } from './middleware/rateLimit.js';
import { publicRouter } from './routes/public.js';
import { adminRouter } from './routes/admin.js';
import { audit } from './services/audit.js';
import { runSourceCheck } from './services/sourceMonitor.js';

/**
 * Cria o primeiro administrador a partir de variáveis de ambiente, somente se ainda
 * não existir nenhum. A senha nunca fica no código; remova as variáveis após o primeiro login.
 */
let bootstrapDone = false;
export async function bootstrapAdmin() {
  if (bootstrapDone) return;
  bootstrapDone = true;
  const { adminBootstrapEmail: email, adminBootstrapPassword: password } = config;
  if (!email || !password) return;
  if (password.length < 12) {
    console.warn('[admin] ADMIN_BOOTSTRAP_PASSWORD precisa ter pelo menos 12 caracteres; administrador não criado.');
    return;
  }
  const db = await getDb();
  const count = await db.query<{ n: number }>('SELECT count(*)::int AS n FROM admin_users');
  if (Number(count[0]?.n) > 0) return;
  const hash = await bcrypt.hash(password, 12);
  const rows = await db.query<{ id: number }>(
    "INSERT INTO admin_users (email, password_hash, role) VALUES ($1, $2, 'admin') ON CONFLICT (email) DO NOTHING RETURNING id",
    [email.toLowerCase(), hash],
  );
  if (rows[0]) await audit(db, null, 'criar_admin_inicial', 'admin_user', rows[0].id);
}

/** Limpeza periódica (LGPD): remove dados técnicos que não precisam ser guardados. */
export async function cleanup() {
  const db = await getDb();
  await db.query("UPDATE reports SET ip_hash = NULL WHERE ip_hash IS NOT NULL AND created_at < now() - interval '30 days'");
  await db.query("UPDATE contestations SET ip_hash = NULL WHERE ip_hash IS NOT NULL AND created_at < now() - interval '30 days'");
  await db.query("DELETE FROM rate_limits WHERE window_start < now() - interval '2 days'");
  await db.query('DELETE FROM ai_cache WHERE expires_at < now()');
  await db.query("DELETE FROM ai_usage WHERE day < CURRENT_DATE - 90");
  await db.query("DELETE FROM source_checks WHERE checked_at < now() - interval '90 days'");
}

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', false);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'"],
          imgSrc: ["'self'", 'data:'],
          fontSrc: ["'self'"],
          connectSrc: ["'self'"],
          frameAncestors: ["'none'"],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          formAction: ["'self'"],
        },
      },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    }),
  );

  // CORS restritivo: por padrão nenhuma origem externa; apenas as listadas em ALLOWED_ORIGINS.
  app.use((req, res, next) => {
    const origin = req.get('origin');
    if (origin && config.allowedOrigins.includes(origin)) {
      res.set('Access-Control-Allow-Origin', origin);
      res.set('Vary', 'Origin');
      res.set('Access-Control-Allow-Credentials', 'true');
      res.set('Access-Control-Allow-Headers', 'Content-Type, X-Requested-With');
      res.set('Access-Control-Allow-Methods', 'GET, POST, PUT, OPTIONS');
      if (req.method === 'OPTIONS') return res.sendStatus(204);
    }
    next();
  });

  app.use(express.json({ limit: '64kb' }));
  app.use(cookieParser());
  app.use('/api', csrfGuard);
  app.use('/api', (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  // Inicialização preguiçosa (ambiente serverless): conecta, migra e cria o admin inicial.
  app.use('/api', async (_req, _res, next) => {
    try {
      await getDb();
      await bootstrapAdmin();
      next();
    } catch (err) {
      console.error('[inicializacao]', err instanceof Error ? err.message : err);
      next(new HttpError(503, 'O serviço está temporariamente indisponível. Tente novamente em instantes.', 'indisponivel'));
    }
  });

  // Limpeza diária (Vercel Cron). Com CRON_SECRET, exige o cabeçalho; sem ele, a rota é limitada
  // a 2 execuções por hora (a operação só apaga dados vencidos, conforme a política de retenção).
  app.get(
    '/api/cron/cleanup',
    (req, _res, next) => {
      if (config.cronSecret && req.get('authorization') !== `Bearer ${config.cronSecret}`) {
        return next(new HttpError(401, 'Não autorizado.', 'nao_autorizado'));
      }
      next();
    },
    rateLimit('cron', 2, 3600),
    async (_req, res) => {
      await cleanup();
      res.json({ ok: true });
    },
  );

  // Verificação diária das fontes oficiais (Vercel Cron). Só cria sugestões para revisão no painel.
  // A própria função ignora chamadas repetidas em menos de 20 horas.
  app.get(
    '/api/cron/sources',
    (req, _res, next) => {
      if (config.cronSecret && req.get('authorization') !== `Bearer ${config.cronSecret}`) {
        return next(new HttpError(401, 'Não autorizado.', 'nao_autorizado'));
      }
      next();
    },
    rateLimit('cron-sources', 2, 3600),
    async (_req, res) => {
      const summary = await runSourceCheck('agendada');
      // Resumo sem dados pessoais (só páginas públicas), para acompanhar nos logs da Vercel.
      for (const f of summary.fontes) {
        console.log(`[verificacao-fontes] ${f.instituicao} | ${f.status} | na página=${f.encontrados} novos=${f.novos} sumiram=${f.sumiram} | ${f.fonte}`);
      }
      res.json({ ok: true, executada: summary.executada, fontes: summary.fontes.length, sugestoesCriadas: summary.sugestoesCriadas });
    },
  );

  app.use('/api', publicRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api', notFound);
  app.use(errorHandler);
  return app;
}
