import { Router } from 'express';
import { z } from 'zod';
import { getDb } from '../db/index.js';
import { HttpError, parseBody } from '../lib/http.js';
import { cleanText, clientIp, hashIp, redactSensitive, spamScore } from '../lib/security.js';
import { rateLimit, hit } from '../middleware/rateLimit.js';
import { lookupPhone } from '../services/lookup.js';
import { answer } from '../services/assistant.js';
import { aiConfigured } from '../services/gemini.js';
import { PHONE_ERROR_MESSAGES, maskForPublic, parsePhone, kindOf } from '../../../shared/phone.js';
import {
  CONTACT_CHANNELS,
  PUBLIC_REPORT_STATUSES,
  REPORT_CATEGORIES,
  type ContactChannel,
  type ReportCategory,
} from '../../../shared/constants.js';

export const publicRouter = Router();

/** Valida telefone + confirmação. Lança erro claro se diferentes ou inválidos. */
function phonePair(phone: string, confirm: string) {
  const a = parsePhone(phone);
  if (!a.ok) throw new HttpError(400, PHONE_ERROR_MESSAGES[a.error], 'telefone_invalido', { campo: 'telefone' });
  const b = parsePhone(confirm);
  if (!b.ok || b.phone.digits !== a.phone.digits) {
    throw new HttpError(
      400,
      'Os dois números digitados são diferentes. Digite o mesmo número nos dois campos.',
      'telefones_diferentes',
      { campo: 'confirmacao' },
    );
  }
  return a.phone;
}

const str = (max: number) => z.string().max(max, 'Texto grande demais.');

publicRouter.get('/health', async (_req, res) => {
  let banco = false;
  try {
    const db = await getDb();
    await db.query('SELECT 1');
    banco = true;
  } catch {
    banco = false;
  }
  res.status(banco ? 200 : 503).json({ ok: banco, banco, ia: aiConfigured() ? 'configurada' : 'nao_configurada' });
});

publicRouter.get('/institutions', async (_req, res) => {
  const db = await getDb();
  const rows = await db.query(
    'SELECT id, name, category, website FROM institutions WHERE is_active ORDER BY name',
  );
  res.set('Cache-Control', 'public, max-age=300');
  res.json(rows.map((r: any) => ({ id: r.id, nome: r.name, categoria: r.category, site: r.website })));
});

const lookupSchema = z.object({
  telefone: str(40),
  confirmacao: str(40),
  instituicaoId: z.number().int().positive().nullable().optional(),
});

publicRouter.post('/lookup', rateLimit('lookup', 40, 60), async (req, res) => {
  const body = parseBody(lookupSchema, req.body);
  const phone = phonePair(body.telefone, body.confirmacao);
  const result = await lookupPhone(phone, body.instituicaoId ?? null);
  res.set('Cache-Control', 'no-store');
  res.json(result);
});

const categoryKeys = Object.keys(REPORT_CATEGORIES) as [ReportCategory, ...ReportCategory[]];
const channelKeys = Object.keys(CONTACT_CHANNELS) as [ContactChannel, ...ContactChannel[]];

const reportSchema = z.object({
  telefone: str(40),
  confirmacao: str(40),
  categoria: z.enum(categoryKeys, { message: 'Escolha o tipo de golpe.' }),
  canal: z.enum(channelKeys, { message: 'Escolha por onde o contato aconteceu.' }),
  dataAproximada: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida.')
    .nullable()
    .optional(),
  descricao: str(2000).nullable().optional(),
  website: z.string().max(200).optional(), // armadilha para robôs (campo invisível)
});

publicRouter.post(
  '/reports',
  rateLimit('reports', 5, 3600, 'Você enviou muitos relatos em pouco tempo. Tente novamente mais tarde.'),
  async (req, res) => {
    const body = parseBody(reportSchema, req.body);
    const phone = phonePair(body.telefone, body.confirmacao);

    // Robôs costumam preencher campos invisíveis: fingimos sucesso e descartamos.
    if (body.website) {
      res.status(201).json({ ok: true });
      return;
    }

    let incidentDate: string | null = null;
    if (body.dataAproximada) {
      const d = new Date(`${body.dataAproximada}T12:00:00Z`);
      const now = Date.now();
      if (Number.isNaN(d.getTime()) || d.getTime() > now + 86400000 || d.getTime() < now - 2 * 365 * 86400000) {
        throw new HttpError(400, 'A data precisa ser de hoje ou dos últimos 2 anos.', 'data_invalida', {
          campo: 'dataAproximada',
        });
      }
      incidentDate = body.dataAproximada;
    }

    const description = body.descricao ? redactSensitive(cleanText(body.descricao, 600)) || null : null;
    const ipHash = hashIp(clientIp(req));

    // Um relato por número, por origem, a cada 24 horas: evita manipulação da contagem.
    const firstToday = await hit(`report-phone:${ipHash}:${phone.digits}`, 1, 86400);
    if (!firstToday) {
      throw new HttpError(
        429,
        'Você já enviou um relato sobre este número hoje. Obrigado! Ele já está registrado.',
        'relato_duplicado',
      );
    }

    const db = await getDb();
    const rows = await db.query<{ id: number }>(
      `INSERT INTO reports (phone_number, category, description, contact_channel, incident_date, spam_score, ip_hash)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [phone.digits, body.categoria, description, body.canal, incidentDate, spamScore(body.descricao), ipHash],
    );
    res.status(201).json({ ok: true, protocolo: `VC-${String(rows[0].id).padStart(6, '0')}` });
  },
);

publicRouter.get('/community', async (req, res) => {
  const page = Math.max(1, Math.min(100, Number(req.query.pagina ?? 1) || 1));
  const pageSize = 20;
  const db = await getDb();
  // Só aparecem números com relatos de pelo menos 2 origens diferentes,
  // ou com relato já analisado, ou com alerta ativo: reduz manipulação e acusações isoladas.
  const rows = await db.query(
    `WITH r AS (
        SELECT phone_number,
               count(*)::int AS total,
               count(DISTINCT coalesce(ip_hash, id::text))::int AS origens,
               count(*) FILTER (WHERE moderation_status = 'analisada')::int AS analisados,
               array_agg(DISTINCT category) AS categorias,
               min(created_at) AS primeiro, max(created_at) AS ultimo
          FROM reports
         WHERE NOT is_hidden AND moderation_status = ANY($1)
         GROUP BY phone_number
     )
     SELECT r.*, EXISTS (SELECT 1 FROM phone_alerts a WHERE a.phone_number = r.phone_number AND a.status = 'ativo') AS alerta
       FROM r
      WHERE r.origens >= 2 OR r.analisados > 0
         OR EXISTS (SELECT 1 FROM phone_alerts a WHERE a.phone_number = r.phone_number AND a.status = 'ativo')
      ORDER BY r.ultimo DESC
      LIMIT $2 OFFSET $3`,
    [PUBLIC_REPORT_STATUSES, pageSize + 1, (page - 1) * pageSize],
  );
  const hasMore = rows.length > pageSize;
  res.set('Cache-Control', 'public, max-age=60');
  res.json({
    pagina: page,
    temMais: hasMore,
    itens: rows.slice(0, pageSize).map((r: any) => {
      const kind = kindOf(r.phone_number) ?? 'fixo';
      return {
        telefone: maskForPublic(r.phone_number, kind),
        quantidade: r.total,
        categorias: (r.categorias as string[]).map(
          (c) => REPORT_CATEGORIES[c as ReportCategory] ?? c,
        ),
        primeiroMes: new Date(r.primeiro).toISOString().slice(0, 7),
        ultimoMes: new Date(r.ultimo).toISOString().slice(0, 7),
        situacao: r.alerta ? 'alerta_analisado' : r.analisados > 0 ? 'analisado' : 'aguardando_analise',
      };
    }),
  });
});

const chatSchema = z.object({
  mensagens: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().min(1).max(1500, 'Mensagem muito longa. Resuma em até 1.500 caracteres.'),
      }),
    )
    .min(1)
    .max(12),
});

publicRouter.post(
  '/assistant',
  rateLimit('assistant-min', 6, 60, 'Muitas perguntas seguidas. Aguarde um minuto e tente de novo.'),
  rateLimit('assistant-day', 60, 86400, 'Você atingiu o limite de perguntas de hoje. Tente novamente amanhã.'),
  async (req, res) => {
    const body = parseBody(chatSchema, req.body);
    const history = body.mensagens.slice(-8);
    if (history[history.length - 1].role !== 'user') {
      throw new HttpError(400, 'A última mensagem precisa ser uma pergunta.', 'validacao');
    }
    const result = await answer(history.map((m) => ({ role: m.role, content: cleanText(m.content, 1500) })));
    res.set('Cache-Control', 'no-store');
    res.json(result);
  },
);

const contestSchema = z.object({
  telefone: str(40),
  confirmacao: str(40),
  mensagem: z.string().min(20, 'Explique o motivo com pelo menos 20 caracteres.').max(1500),
  email: z.union([z.literal(''), z.email('E-mail inválido.').max(200)]).optional(),
  website: z.string().max(200).optional(),
});

publicRouter.post(
  '/contestations',
  rateLimit('contest', 3, 3600, 'Você enviou muitos pedidos em pouco tempo. Tente novamente mais tarde.'),
  async (req, res) => {
    const body = parseBody(contestSchema, req.body);
    const phone = phonePair(body.telefone, body.confirmacao);
    if (body.website) {
      res.status(201).json({ ok: true });
      return;
    }
    const db = await getDb();
    const rows = await db.query<{ id: number }>(
      `INSERT INTO contestations (phone_number, message, contact_email, ip_hash) VALUES ($1, $2, $3, $4) RETURNING id`,
      [phone.digits, cleanText(body.mensagem, 1500), body.email || null, hashIp(clientIp(req))],
    );
    res.status(201).json({ ok: true, protocolo: `CT-${String(rows[0].id).padStart(6, '0')}` });
  },
);
