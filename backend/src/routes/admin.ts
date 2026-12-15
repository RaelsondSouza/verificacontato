import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { getDb } from '../db/index.js';
import { HttpError, parseBody } from '../lib/http.js';
import { cleanText, redactSensitive } from '../lib/security.js';
import { rateLimit } from '../middleware/rateLimit.js';
import { clearSession, issueSession, requireAdmin, requireRole } from '../middleware/auth.js';
import { audit } from '../services/audit.js';
import { extractLiteralPhones, runSourceCheck } from '../services/sourceMonitor.js';
import { AiUnavailableError, aiConfigured, generate, parseJsonLoose } from '../services/gemini.js';
import { PHONE_ERROR_MESSAGES, formatDigits, kindOf, onlyDigits, parsePhone } from '../../../shared/phone.js';
import {
  ALERT_STATUS,
  CONTESTATION_STATUS,
  INSTITUTION_CATEGORIES,
  MODERATION_STATUS,
  OFFICIAL_PHONE_STATUS,
  REPORT_CATEGORIES,
} from '../../../shared/constants.js';

export const adminRouter = Router();

// Hash fixo usado para equalizar o tempo de resposta quando o e-mail não existe.
const DUMMY_HASH = bcrypt.hashSync('verificacontato-dummy-password', 10);

const loginSchema = z.object({
  email: z.email('Digite um e-mail válido.').max(200),
  senha: z.string().min(1, 'Digite a senha.').max(200),
});

adminRouter.post(
  '/login',
  rateLimit('admin-login', 5, 900, 'Muitas tentativas de login. Aguarde 15 minutos.'),
  async (req, res) => {
    const body = parseBody(loginSchema, req.body);
    const db = await getDb();
    const user = (
      await db.query('SELECT id, email, role, password_hash, is_active FROM admin_users WHERE lower(email) = lower($1)', [
        body.email,
      ])
    )[0];
    const valid = await bcrypt.compare(body.senha, user?.password_hash ?? DUMMY_HASH);
    if (!user || !valid || !user.is_active) {
      await audit(db, null, 'login_falhou', 'admin_user', null, {});
      throw new HttpError(401, 'E-mail ou senha incorretos.', 'login_invalido');
    }
    await db.query('UPDATE admin_users SET last_login_at = now() WHERE id = $1', [user.id]);
    await audit(db, user.id, 'login', 'admin_user', user.id);
    issueSession(res, { id: user.id, email: user.email, role: user.role });
    res.json({ id: user.id, email: user.email, papel: user.role });
  },
);

adminRouter.post('/logout', (_req, res) => {
  clearSession(res);
  res.json({ ok: true });
});

// Tudo abaixo exige login.
adminRouter.use(requireAdmin);

adminRouter.get('/me', (req, res) => {
  res.json({ id: req.admin!.id, email: req.admin!.email, papel: req.admin!.role });
});

adminRouter.get('/meta', (_req, res) => {
  res.json({
    categorias: REPORT_CATEGORIES,
    statusModeracao: MODERATION_STATUS,
    statusTelefone: OFFICIAL_PHONE_STATUS,
    statusContestacao: CONTESTATION_STATUS,
    statusAlerta: ALERT_STATUS,
    categoriasInstituicao: INSTITUTION_CATEGORIES,
    iaConfigurada: aiConfigured(),
  });
});

adminRouter.get('/stats', async (_req, res) => {
  const db = await getDb();
  const [byStatus, last7, top, counts, ai] = await Promise.all([
    db.query('SELECT moderation_status AS status, count(*)::int AS qtd FROM reports GROUP BY 1'),
    db.query(
      `SELECT to_char(date_trunc('day', created_at), 'YYYY-MM-DD') AS dia, count(*)::int AS qtd
         FROM reports WHERE created_at > now() - interval '7 days' GROUP BY 1 ORDER BY 1`,
    ),
    db.query(
      `SELECT phone_number, count(*)::int AS qtd FROM reports
        WHERE NOT is_hidden AND moderation_status IN ('recebida','em_analise','analisada')
        GROUP BY 1 ORDER BY 2 DESC LIMIT 5`,
    ),
    db.query(`SELECT
        (SELECT count(*)::int FROM institutions) AS instituicoes,
        (SELECT count(*)::int FROM official_phones WHERE verification_status = 'verificado') AS telefones_oficiais,
        (SELECT count(*)::int FROM phone_alerts WHERE status = 'ativo') AS alertas_ativos,
        (SELECT count(*)::int FROM contestations WHERE status IN ('recebida','em_analise')) AS contestacoes_abertas,
        (SELECT count(*)::int FROM reports) AS relatos_total,
        (SELECT count(*)::int FROM phone_suggestions WHERE status = 'pendente') AS sugestoes_pendentes`),
    db.query('SELECT calls FROM ai_usage WHERE day = CURRENT_DATE'),
  ]);
  res.json({
    relatosPorStatus: Object.fromEntries(byStatus.map((r: any) => [r.status, r.qtd])),
    relatosUltimos7Dias: last7,
    numerosMaisRelatados: top.map((t: any) => ({
      telefone: formatDigits(t.phone_number, kindOf(t.phone_number) ?? 'fixo'),
      digitos: t.phone_number,
      quantidade: t.qtd,
    })),
    ...counts[0],
    usoIaHoje: ai[0]?.calls ?? 0,
  });
});

// ------------------------------------------------------------------ Denúncias
adminRouter.get('/reports', async (req, res) => {
  const db = await getDb();
  const where: string[] = [];
  const params: unknown[] = [];
  const phone = onlyDigits(String(req.query.telefone ?? ''));
  if (phone) {
    const parsed = parsePhone(phone);
    params.push(parsed.ok ? parsed.phone.digits : phone);
    where.push(`phone_number LIKE '%' || $${params.length} || '%'`);
  }
  if (req.query.categoria && String(req.query.categoria) in REPORT_CATEGORIES) {
    params.push(String(req.query.categoria));
    where.push(`category = $${params.length}`);
  }
  if (req.query.status && String(req.query.status) in MODERATION_STATUS) {
    params.push(String(req.query.status));
    where.push(`moderation_status = $${params.length}`);
  }
  const page = Math.max(1, Number(req.query.pagina ?? 1) || 1);
  params.push(26, (page - 1) * 25);
  const rows = await db.query(
    `SELECT id, phone_number, category, description, contact_channel, incident_date, moderation_status,
            is_hidden, spam_score, created_at,
            (SELECT count(*)::int FROM reports r2 WHERE r2.phone_number = reports.phone_number) AS total_numero
       FROM reports ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
      ORDER BY created_at DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params,
  );
  res.json({ pagina: page, temMais: rows.length > 25, itens: rows.slice(0, 25).map(mapReport) });
});

function mapReport(r: any) {
  return {
    id: r.id,
    telefone: formatDigits(r.phone_number, kindOf(r.phone_number) ?? 'fixo'),
    digitos: r.phone_number,
    categoria: r.category,
    descricao: r.description,
    canal: r.contact_channel,
    dataAproximada: r.incident_date ? new Date(r.incident_date).toISOString().slice(0, 10) : null,
    status: r.moderation_status,
    oculto: r.is_hidden,
    pontuacaoSpam: r.spam_score,
    criadoEm: r.created_at,
    totalNumero: r.total_numero,
    analiseIa: r.ai_analysis ?? null,
  };
}

adminRouter.get('/reports/:id', async (req, res) => {
  const db = await getDb();
  const id = Number(req.params.id);
  const r = (await db.query('SELECT *, (SELECT count(*)::int FROM reports r2 WHERE r2.phone_number = reports.phone_number) AS total_numero FROM reports WHERE id = $1', [id]))[0];
  if (!r) throw new HttpError(404, 'Denúncia não encontrada.', 'nao_encontrado');
  const history = await db.query(
    `SELECT ra.*, au.email FROM report_analysis ra LEFT JOIN admin_users au ON au.id = ra.moderator_id
      WHERE report_id = $1 ORDER BY analyzed_at DESC`,
    [id],
  );
  const similar = await db.query(
    `SELECT id, category, contact_channel, moderation_status, created_at FROM reports
      WHERE phone_number = $1 AND id <> $2 ORDER BY created_at DESC LIMIT 20`,
    [r.phone_number, id],
  );
  res.json({
    ...mapReport(r),
    historico: history.map((h: any) => ({
      status: h.analysis_status,
      justificativa: h.justification,
      moderador: h.email,
      data: h.analyzed_at,
    })),
    outrosRelatosDoNumero: similar,
  });
});

const moderateSchema = z.object({
  status: z.enum(Object.keys(MODERATION_STATUS) as [string, ...string[]]),
  justificativa: z.string().min(5, 'Escreva a justificativa da decisão (mínimo 5 caracteres).').max(1000),
  ocultar: z.boolean().optional(),
  descricaoCorrigida: z.string().max(600).nullable().optional(),
});

adminRouter.post('/reports/:id/moderate', async (req, res) => {
  const body = parseBody(moderateSchema, req.body);
  const id = Number(req.params.id);
  const db = await getDb();
  await db.transaction(async (tx) => {
    const r = (await tx.query('SELECT id, moderation_status, is_hidden FROM reports WHERE id = $1', [id]))[0];
    if (!r) throw new HttpError(404, 'Denúncia não encontrada.', 'nao_encontrado');
    const hide = body.ocultar ?? r.is_hidden;
    if (body.descricaoCorrigida !== undefined) {
      const desc = body.descricaoCorrigida ? redactSensitive(cleanText(body.descricaoCorrigida, 600)) : null;
      await tx.query('UPDATE reports SET description = $1 WHERE id = $2', [desc, id]);
    }
    await tx.query('UPDATE reports SET moderation_status = $1, is_hidden = $2, updated_at = now() WHERE id = $3', [
      body.status,
      hide,
      id,
    ]);
    await tx.query(
      'INSERT INTO report_analysis (report_id, analysis_status, moderator_id, justification) VALUES ($1, $2, $3, $4)',
      [id, body.status, req.admin!.id, cleanText(body.justificativa, 1000)],
    );
    await audit(tx, req.admin!.id, 'moderar_denuncia', 'report', id, {
      de: r.moderation_status,
      para: body.status,
      oculto: hide,
      descricaoEditada: body.descricaoCorrigida !== undefined,
    });
  });
  res.json({ ok: true });
});

/** A IA sugere — o moderador decide. A sugestão fica registrada na denúncia. */
adminRouter.post('/reports/:id/ai-analysis', rateLimit('admin-ai', 30, 3600), async (req, res) => {
  const id = Number(req.params.id);
  const db = await getDb();
  const r = (await db.query('SELECT * FROM reports WHERE id = $1', [id]))[0];
  if (!r) throw new HttpError(404, 'Denúncia não encontrada.', 'nao_encontrado');
  const others = await db.query(
    `SELECT category, contact_channel, left(coalesce(description,''), 300) AS description FROM reports
      WHERE phone_number = $1 AND id <> $2 ORDER BY created_at DESC LIMIT 10`,
    [r.phone_number, id],
  );
  const prompt = JSON.stringify({
    relato: {
      categoria_informada: r.category,
      canal: r.contact_channel,
      descricao: r.description ? redactSensitive(r.description) : null,
    },
    outros_relatos_do_mesmo_numero: others.map((o: any) => ({ ...o, description: redactSensitive(o.description) })),
    categorias_validas: Object.keys(REPORT_CATEGORIES),
  });
  try {
    const raw = await generate({
      system: `Você auxilia moderadores de uma plataforma brasileira de relatos de golpes telefônicos.
Analise o relato e responda SOMENTE com JSON no formato:
{"categoria_sugerida": "<uma das categorias_validas>", "parece_spam": true|false, "contem_dados_pessoais": true|false,
 "resumo": "<até 2 frases neutras>", "padroes_semelhantes": "<padrões em comum com os outros relatos ou 'nenhum'>",
 "pontos_de_atencao": "<o que o moderador deve verificar>"}
Regras: não afirme que houve crime; não acuse pessoas; use linguagem neutra ("relato indica", "possível"). Quantidade de relatos não é prova.`,
      messages: [{ role: 'user', text: prompt }],
      json: true,
      maxOutputTokens: 800,
      temperature: 0.1,
    });
    const parsed = parseJsonLoose<Record<string, unknown>>(raw);
    if (!parsed) throw new AiUnavailableError('falha');
    const analysis = { ...parsed, geradoEm: new Date().toISOString(), aviso: 'Sugestão automática. A decisão é do moderador.' };
    await db.query('UPDATE reports SET ai_analysis = $1 WHERE id = $2', [JSON.stringify(analysis), id]);
    await audit(db, req.admin!.id, 'analise_ia_denuncia', 'report', id);
    res.json(analysis);
  } catch (err) {
    if (err instanceof AiUnavailableError) {
      throw new HttpError(503, aiMessage(err.reason), 'ia_indisponivel');
    }
    throw err;
  }
});

function aiMessage(reason: AiUnavailableError['reason']): string {
  if (reason === 'nao_configurada') return 'A IA não está configurada (GEMINI_API_KEY ausente).';
  if (reason === 'cota_diaria') return 'O limite diário de uso da IA foi atingido.';
  return 'A IA não respondeu agora. Tente novamente mais tarde.';
}

// ------------------------------------------------------------------ Alertas analisados
const alertSchema = z.object({
  telefone: z.string().max(40),
  natureza: z.string().min(5).max(300),
  justificativa: z.string().min(10).max(2000),
  origem: z.string().min(3).max(500),
  status: z.enum(['ativo', 'encerrado']).optional(),
});

adminRouter.get('/alerts', async (_req, res) => {
  const db = await getDb();
  const rows = await db.query(
    `SELECT a.*, au.email FROM phone_alerts a LEFT JOIN admin_users au ON au.id = a.moderator_id ORDER BY a.updated_at DESC LIMIT 200`,
  );
  res.json(
    rows.map((a: any) => ({
      id: a.id,
      telefone: formatDigits(a.phone_number, kindOf(a.phone_number) ?? 'fixo'),
      digitos: a.phone_number,
      natureza: a.nature,
      justificativa: a.justification,
      origem: a.information_source,
      status: a.status,
      moderador: a.email,
      dataAnalise: a.analyzed_at,
    })),
  );
});

adminRouter.post('/alerts', async (req, res) => {
  const body = parseBody(alertSchema, req.body);
  const parsed = parsePhone(body.telefone);
  if (!parsed.ok) throw new HttpError(400, PHONE_ERROR_MESSAGES[parsed.error], 'telefone_invalido');
  const db = await getDb();
  const id = await db.transaction(async (tx) => {
    const row = (
      await tx.query(
        `INSERT INTO phone_alerts (phone_number, nature, justification, information_source, status, moderator_id)
         VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
        [parsed.phone.digits, body.natureza, body.justificativa, body.origem, body.status ?? 'ativo', req.admin!.id],
      )
    )[0];
    await audit(tx, req.admin!.id, 'criar_alerta', 'phone_alert', row.id, { telefone: parsed.phone.digits });
    return row.id;
  });
  res.status(201).json({ id });
});

adminRouter.put('/alerts/:id', async (req, res) => {
  const body = parseBody(alertSchema.partial(), req.body);
  const id = Number(req.params.id);
  const db = await getDb();
  await db.transaction(async (tx) => {
    const cur = (await tx.query('SELECT * FROM phone_alerts WHERE id = $1', [id]))[0];
    if (!cur) throw new HttpError(404, 'Alerta não encontrado.', 'nao_encontrado');
    await tx.query(
      `UPDATE phone_alerts SET nature = $1, justification = $2, information_source = $3, status = $4,
              moderator_id = $5, analyzed_at = now(), updated_at = now() WHERE id = $6`,
      [
        body.natureza ?? cur.nature,
        body.justificativa ?? cur.justification,
        body.origem ?? cur.information_source,
        body.status ?? cur.status,
        req.admin!.id,
        id,
      ],
    );
    await audit(tx, req.admin!.id, 'atualizar_alerta', 'phone_alert', id, { status: body.status ?? cur.status });
  });
  res.json({ ok: true });
});

// ------------------------------------------------------------------ Instituições
const institutionSchema = z.object({
  nome: z.string().min(2).max(150),
  categoria: z.enum(Object.keys(INSTITUTION_CATEGORIES) as [string, ...string[]]),
  site: z.union([z.literal(''), z.url().startsWith('https://', 'Use um endereço https://')]).optional(),
  ativo: z.boolean().optional(),
});

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

adminRouter.get('/institutions', async (_req, res) => {
  const db = await getDb();
  const rows = await db.query(
    `SELECT i.*, (SELECT count(*)::int FROM official_phones op WHERE op.institution_id = i.id AND op.verification_status = 'verificado') AS telefones
       FROM institutions i ORDER BY name`,
  );
  res.json(
    rows.map((i: any) => ({
      id: i.id,
      nome: i.name,
      categoria: i.category,
      site: i.website,
      ativo: i.is_active,
      telefones: i.telefones,
    })),
  );
});

adminRouter.post('/institutions', requireRole('admin'), async (req, res) => {
  const body = parseBody(institutionSchema, req.body);
  const db = await getDb();
  const id = await db.transaction(async (tx) => {
    const exists = await tx.query('SELECT 1 FROM institutions WHERE slug = $1 OR lower(name) = lower($2)', [
      slugify(body.nome),
      body.nome,
    ]);
    if (exists.length) throw new HttpError(409, 'Já existe uma instituição com esse nome.', 'duplicado');
    const row = (
      await tx.query(
        'INSERT INTO institutions (name, slug, category, website, is_active) VALUES ($1, $2, $3, $4, $5) RETURNING id',
        [body.nome, slugify(body.nome), body.categoria, body.site || null, body.ativo ?? true],
      )
    )[0];
    await audit(tx, req.admin!.id, 'criar_instituicao', 'institution', row.id, { nome: body.nome });
    return row.id;
  });
  res.status(201).json({ id });
});

adminRouter.put('/institutions/:id', requireRole('admin'), async (req, res) => {
  const body = parseBody(institutionSchema.partial(), req.body);
  const id = Number(req.params.id);
  const db = await getDb();
  await db.transaction(async (tx) => {
    const cur = (await tx.query('SELECT * FROM institutions WHERE id = $1', [id]))[0];
    if (!cur) throw new HttpError(404, 'Instituição não encontrada.', 'nao_encontrado');
    await tx.query(
      'UPDATE institutions SET name = $1, category = $2, website = $3, is_active = $4, updated_at = now() WHERE id = $5',
      [body.nome ?? cur.name, body.categoria ?? cur.category, body.site === undefined ? cur.website : body.site || null, body.ativo ?? cur.is_active, id],
    );
    await audit(tx, req.admin!.id, 'atualizar_instituicao', 'institution', id, body as Record<string, unknown>);
  });
  res.json({ ok: true });
});

// ------------------------------------------------------------------ Telefones oficiais
const officialSchema = z.object({
  instituicaoId: z.number().int().positive(),
  telefone: z.string().max(40),
  tipoContato: z.string().min(2).max(150),
  descricao: z.string().max(500).nullable().optional(),
  fonte: z.url('Informe o endereço (URL) da página oficial.').startsWith('https://', 'A fonte precisa ser https://'),
  dataConsultaFonte: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data da consulta inválida.'),
  status: z.enum(Object.keys(OFFICIAL_PHONE_STATUS) as [string, ...string[]]).optional(),
});

adminRouter.get('/official-phones', async (req, res) => {
  const db = await getDb();
  const params: unknown[] = [];
  let where = '';
  if (req.query.instituicaoId) {
    params.push(Number(req.query.instituicaoId));
    where = 'WHERE op.institution_id = $1';
  }
  const rows = await db.query(
    `SELECT op.*, i.name AS institution_name FROM official_phones op JOIN institutions i ON i.id = op.institution_id
     ${where} ORDER BY i.name, op.contact_type`,
    params,
  );
  res.json(
    rows.map((o: any) => ({
      id: o.id,
      instituicaoId: o.institution_id,
      instituicao: o.institution_name,
      telefone: formatDigits(o.phone_number, kindOf(o.phone_number) ?? 'fixo'),
      digitos: o.phone_number,
      tipoContato: o.contact_type,
      descricao: o.description,
      fonte: o.source_url,
      dataConsultaFonte: new Date(o.source_checked_at).toISOString().slice(0, 10),
      ultimaVerificacao: o.last_verified_at,
      status: o.verification_status,
      validadoPor: o.validated_by,
    })),
  );
});

function sourceMatchesInstitution(sourceUrl: string, website: string | null): boolean {
  if (!website) return true;
  try {
    const src = new URL(sourceUrl).hostname.replace(/^www\./, '');
    const site = new URL(website).hostname.replace(/^www\./, '');
    return src === site || src.endsWith(`.${site}`) || site.endsWith(`.${src}`);
  } catch {
    return false;
  }
}

adminRouter.post('/official-phones', requireRole('admin'), async (req, res) => {
  const body = parseBody(officialSchema, req.body);
  const parsed = parsePhone(body.telefone);
  if (!parsed.ok) throw new HttpError(400, PHONE_ERROR_MESSAGES[parsed.error], 'telefone_invalido');
  const db = await getDb();
  const inst = (await db.query('SELECT id, website FROM institutions WHERE id = $1', [body.instituicaoId]))[0];
  if (!inst) throw new HttpError(400, 'Instituição não encontrada.', 'validacao');
  if (!sourceMatchesInstitution(body.fonte, inst.website) && !(req.body?.confirmarFonteExterna === true)) {
    throw new HttpError(
      400,
      'A fonte não está no mesmo domínio do site oficial da instituição. Confirme que é uma fonte oficial (ex.: gov.br) marcando "fonte externa confirmada".',
      'fonte_dominio_diferente',
    );
  }
  const id = await db.transaction(async (tx) => {
    const row = (
      await tx.query(
        `INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at,
                                      verification_status, validated_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING RETURNING id`,
        [
          body.instituicaoId,
          parsed.phone.digits,
          body.tipoContato,
          body.descricao ?? null,
          body.fonte,
          body.dataConsultaFonte,
          body.status ?? 'verificado',
          req.admin!.email,
        ],
      )
    )[0];
    if (!row) throw new HttpError(409, 'Este número já está cadastrado para a instituição com esse tipo de contato.', 'duplicado');
    await audit(tx, req.admin!.id, 'criar_telefone_oficial', 'official_phone', row.id, {
      telefone: parsed.phone.digits,
      fonte: body.fonte,
    });
    return row.id;
  });
  res.status(201).json({ id });
});

adminRouter.put('/official-phones/:id', requireRole('admin'), async (req, res) => {
  const body = parseBody(officialSchema.partial(), req.body);
  const id = Number(req.params.id);
  const db = await getDb();
  await db.transaction(async (tx) => {
    const cur = (await tx.query('SELECT * FROM official_phones WHERE id = $1', [id]))[0];
    if (!cur) throw new HttpError(404, 'Telefone não encontrado.', 'nao_encontrado');
    let digits = cur.phone_number;
    if (body.telefone) {
      const parsed = parsePhone(body.telefone);
      if (!parsed.ok) throw new HttpError(400, PHONE_ERROR_MESSAGES[parsed.error], 'telefone_invalido');
      digits = parsed.phone.digits;
    }
    const reverified = Boolean(body.fonte || body.dataConsultaFonte || body.status === 'verificado');
    await tx.query(
      `UPDATE official_phones SET phone_number = $1, contact_type = $2, description = $3, source_url = $4,
              source_checked_at = $5, verification_status = $6, validated_by = $7,
              last_verified_at = CASE WHEN $8 THEN now() ELSE last_verified_at END, updated_at = now()
        WHERE id = $9`,
      [
        digits,
        body.tipoContato ?? cur.contact_type,
        body.descricao === undefined ? cur.description : body.descricao,
        body.fonte ?? cur.source_url,
        body.dataConsultaFonte ?? cur.source_checked_at,
        body.status ?? cur.verification_status,
        req.admin!.email,
        reverified,
        id,
      ],
    );
    await audit(tx, req.admin!.id, 'atualizar_telefone_oficial', 'official_phone', id, {
      antes: { telefone: cur.phone_number, fonte: cur.source_url, status: cur.verification_status },
      depois: { telefone: digits, fonte: body.fonte ?? cur.source_url, status: body.status ?? cur.verification_status },
    });
  });
  res.json({ ok: true });
});

/**
 * Assistente de fontes: o administrador cola o texto copiado de uma página oficial.
 * A IA organiza os números encontrados; o servidor descarta qualquer número que
 * não apareça literalmente no texto (a IA não pode inventar números).
 * Nada é salvo automaticamente: o administrador revisa e confirma cada item.
 */
const extractSchema = z.object({
  instituicaoId: z.number().int().positive(),
  fonte: z.url().startsWith('https://'),
  textoDaPagina: z.string().min(20, 'Cole o texto da página oficial.').max(30000),
});

adminRouter.post('/official-phones/extract', requireRole('admin'), rateLimit('admin-extract', 20, 3600), async (req, res) => {
  const body = parseBody(extractSchema, req.body);
  const db = await getDb();
  const inst = (await db.query('SELECT id, name FROM institutions WHERE id = $1', [body.instituicaoId]))[0];
  if (!inst) throw new HttpError(400, 'Instituição não encontrada.', 'validacao');

  const existing = new Set(
    (
      await db.query("SELECT phone_number FROM official_phones WHERE institution_id = $1 AND verification_status <> 'removido'", [inst.id])
    ).map((r: any) => r.phone_number as string),
  );
  const pageDigits = onlyDigits(body.textoDaPagina);
  const literalCandidates = extractLiteralPhones(body.textoDaPagina);

  let aiItems: Array<{ telefone: string; tipo_contato?: string; descricao?: string }> = [];
  let aiUsed = false;
  try {
    const raw = await generate({
      system: `Você extrai telefones de atendimento de um texto copiado de uma página oficial da instituição "${inst.name}".
Responda SOMENTE com JSON: {"telefones":[{"telefone":"<exatamente como aparece no texto>","tipo_contato":"<rótulo do texto, ex.: SAC, Ouvidoria, Capitais e regiões metropolitanas>","descricao":"<horário ou observação do texto, se houver>"}]}
Regras: inclua apenas números que aparecem LITERALMENTE no texto. Nunca complete, corrija ou invente números. Se não houver números, devolva {"telefones":[]}.`,
      messages: [{ role: 'user', text: body.textoDaPagina }],
      json: true,
      maxOutputTokens: 1500,
      temperature: 0,
    });
    const parsed = parseJsonLoose<{ telefones?: typeof aiItems }>(raw);
    aiItems = parsed?.telefones ?? [];
    aiUsed = true;
  } catch (err) {
    if (!(err instanceof AiUnavailableError)) throw err;
  }

  const map = new Map<string, { telefone: string; digitos: string; tipoContato: string; descricao: string; jaCadastrado: boolean }>();
  const add = (raw: string, tipo = '', desc = '') => {
    const p = parsePhone(raw);
    if (!p.ok) return;
    // Defesa contra alucinação: os dígitos precisam existir no texto colado.
    if (!pageDigits.includes(onlyDigits(raw)) && !pageDigits.includes(p.phone.digits)) return;
    const prev = map.get(p.phone.digits);
    map.set(p.phone.digits, {
      telefone: p.phone.formatted,
      digitos: p.phone.digits,
      tipoContato: tipo || prev?.tipoContato || '',
      descricao: desc || prev?.descricao || '',
      jaCadastrado: existing.has(p.phone.digits),
    });
  };
  literalCandidates.forEach((c) => add(c));
  aiItems.forEach((i) => add(String(i.telefone ?? ''), String(i.tipo_contato ?? ''), String(i.descricao ?? '')));

  await audit(db, req.admin!.id, 'extrair_telefones_fonte', 'institution', inst.id, { fonte: body.fonte, encontrados: map.size, ia: aiUsed });
  res.json({
    instituicao: inst.name,
    fonte: body.fonte,
    iaUtilizada: aiUsed,
    candidatos: [...map.values()],
    aviso: 'Revise cada número na página oficial antes de confirmar. Nada foi salvo ainda.',
  });
});

// A extração literal fica no serviço de verificação de fontes (reaproveitada aqui).
export { extractLiteralPhones };

// ------------------------------------------------------------------ Verificação diária das fontes oficiais
/**
 * Um robô relê diariamente as páginas oficiais cadastradas e cria sugestões ("novo" ou "sumiu").
 * Nada muda na base sem a aprovação de um administrador; cada decisão fica no histórico.
 */
adminRouter.get('/source-checks', async (_req, res) => {
  const db = await getDb();
  const latest = await db.query(
    `SELECT DISTINCT ON (sc.source_url, sc.institution_id)
            sc.source_url, sc.status, sc.http_status, jsonb_array_length(sc.phones_found) AS encontrados,
            sc.new_count, sc.missing_count, sc.ai_used, sc.message, sc.run_type, sc.checked_at, i.name AS instituicao
       FROM source_checks sc JOIN institutions i ON i.id = sc.institution_id
      ORDER BY sc.source_url, sc.institution_id, sc.checked_at DESC`,
  );
  const last = await db.query("SELECT max(checked_at) AS em FROM source_checks WHERE run_type = 'agendada'");
  res.json({
    ultimaExecucaoAgendada: last[0]?.em ?? null,
    fontes: latest
      .map((r: any) => ({
        instituicao: r.instituicao,
        fonte: r.source_url,
        status: r.status,
        httpStatus: r.http_status,
        encontrados: Number(r.encontrados ?? 0),
        novos: r.new_count,
        sumiram: r.missing_count,
        iaUtilizada: r.ai_used,
        mensagem: r.message,
        tipo: r.run_type,
        verificadaEm: r.checked_at,
      }))
      .sort((a: any, b: any) => a.instituicao.localeCompare(b.instituicao, 'pt-BR')),
  });
});

adminRouter.post('/source-checks/run', requireRole('admin'), rateLimit('admin-source-run', 3, 3600), async (req, res) => {
  const summary = await runSourceCheck('manual', req.admin!.id);
  res.json(summary);
});

adminRouter.get('/phone-suggestions', async (req, res) => {
  const status = typeof req.query.status === 'string' && ['pendente', 'aprovada', 'rejeitada'].includes(req.query.status) ? req.query.status : 'pendente';
  const db = await getDb();
  const rows = await db.query(
    `SELECT ps.*, i.name AS instituicao, op.contact_type AS tipo_atual
       FROM phone_suggestions ps
       JOIN institutions i ON i.id = ps.institution_id
       LEFT JOIN official_phones op ON op.id = ps.official_phone_id
      WHERE ps.status = $1
      ORDER BY ps.created_at DESC, ps.id DESC LIMIT 200`,
    [status],
  );
  res.json(
    rows.map((r: any) => ({
      id: r.id,
      instituicaoId: r.institution_id,
      instituicao: r.instituicao,
      tipo: r.kind,
      telefone: formatDigits(r.phone_number, kindOf(r.phone_number) ?? 'fixo'),
      digitos: r.phone_number,
      tipoContato: r.contact_type ?? r.tipo_atual ?? '',
      descricao: r.description ?? '',
      fonte: r.source_url,
      iaUtilizada: r.ai_used,
      status: r.status,
      observacao: r.review_note,
      criadaEm: r.created_at,
      revisadaEm: r.reviewed_at,
    })),
  );
});

const approveSuggestionSchema = z.object({
  tipoContato: z.string().trim().max(120).optional(),
  descricao: z.string().trim().max(300).optional(),
});

adminRouter.post('/phone-suggestions/:id/approve', requireRole('admin'), async (req, res) => {
  const body = parseBody(approveSuggestionSchema, req.body ?? {});
  const id = Number(req.params.id);
  const db = await getDb();
  await db.transaction(async (tx) => {
    const s = (await tx.query("SELECT * FROM phone_suggestions WHERE id = $1 AND status = 'pendente'", [id]))[0];
    if (!s) throw new HttpError(404, 'Sugestão não encontrada ou já revisada.', 'nao_encontrado');
    if (s.kind === 'novo') {
      const tipo = body.tipoContato || s.contact_type;
      if (!tipo) throw new HttpError(400, 'Informe o tipo de contato (ex.: SAC, Ouvidoria) antes de aprovar.', 'validacao');
      const row = (
        await tx.query(
          `INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at,
                                        verification_status, validated_by)
           VALUES ($1, $2, $3, $4, $5, CURRENT_DATE, 'verificado', $6)
           ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING RETURNING id`,
          [s.institution_id, s.phone_number, tipo, (body.descricao ?? s.description) || null, s.source_url, req.admin!.email],
        )
      )[0];
      if (!row) throw new HttpError(409, 'Este número já está cadastrado para a instituição com esse tipo de contato.', 'duplicado');
      await audit(tx, req.admin!.id, 'aprovar_sugestao_telefone', 'official_phone', row.id, {
        sugestao: id,
        tipo: 'novo',
        telefone: s.phone_number,
        fonte: s.source_url,
      });
    } else {
      // "Sumiu": o número deixa de aparecer como oficial nas consultas (fica no histórico como desatualizado).
      if (s.official_phone_id) {
        await tx.query(
          "UPDATE official_phones SET verification_status = 'desatualizado', validated_by = $1, updated_at = now() WHERE id = $2",
          [req.admin!.email, s.official_phone_id],
        );
      }
      await audit(tx, req.admin!.id, 'aprovar_sugestao_telefone', 'official_phone', s.official_phone_id, {
        sugestao: id,
        tipo: 'sumiu',
        telefone: s.phone_number,
        fonte: s.source_url,
      });
    }
    await tx.query(
      "UPDATE phone_suggestions SET status = 'aprovada', reviewed_by = $1, reviewed_at = now(), review_note = NULL WHERE id = $2",
      [req.admin!.id, id],
    );
  });
  res.json({ ok: true });
});

const rejectSuggestionSchema = z.object({
  justificativa: z.string().trim().min(3, 'Explique em poucas palavras por que a sugestão foi rejeitada.').max(500),
});

adminRouter.post('/phone-suggestions/:id/reject', requireRole('admin'), async (req, res) => {
  const body = parseBody(rejectSuggestionSchema, req.body ?? {});
  const id = Number(req.params.id);
  const db = await getDb();
  await db.transaction(async (tx) => {
    const rows = await tx.query(
      `UPDATE phone_suggestions SET status = 'rejeitada', reviewed_by = $1, reviewed_at = now(), review_note = $2
        WHERE id = $3 AND status = 'pendente' RETURNING phone_number, kind, source_url`,
      [req.admin!.id, cleanText(body.justificativa, 500), id],
    );
    if (!rows[0]) throw new HttpError(404, 'Sugestão não encontrada ou já revisada.', 'nao_encontrado');
    await audit(tx, req.admin!.id, 'rejeitar_sugestao_telefone', 'phone_suggestion', id, {
      tipo: rows[0].kind,
      telefone: rows[0].phone_number,
      fonte: rows[0].source_url,
      justificativa: cleanText(body.justificativa, 500),
    });
  });
  res.json({ ok: true });
});

// ------------------------------------------------------------------ Contestações
adminRouter.get('/contestations', async (_req, res) => {
  const db = await getDb();
  const rows = await db.query(
    `SELECT c.*, au.email AS resolvido_por FROM contestations c LEFT JOIN admin_users au ON au.id = c.resolved_by
      ORDER BY (c.status IN ('recebida','em_analise')) DESC, c.created_at DESC LIMIT 200`,
  );
  res.json(
    rows.map((c: any) => ({
      id: c.id,
      telefone: formatDigits(c.phone_number, kindOf(c.phone_number) ?? 'fixo'),
      digitos: c.phone_number,
      mensagem: c.message,
      email: c.contact_email,
      status: c.status,
      resolucao: c.resolution,
      resolvidoPor: c.resolvido_por,
      criadoEm: c.created_at,
    })),
  );
});

const resolveSchema = z.object({
  status: z.enum(['em_analise', 'procedente', 'improcedente']),
  resolucao: z.string().min(5).max(1500),
});

adminRouter.post('/contestations/:id/resolve', async (req, res) => {
  const body = parseBody(resolveSchema, req.body);
  const id = Number(req.params.id);
  const db = await getDb();
  await db.transaction(async (tx) => {
    const cur = (await tx.query('SELECT id FROM contestations WHERE id = $1', [id]))[0];
    if (!cur) throw new HttpError(404, 'Contestação não encontrada.', 'nao_encontrado');
    await tx.query(
      'UPDATE contestations SET status = $1, resolution = $2, resolved_by = $3, resolved_at = now() WHERE id = $4',
      [body.status, body.resolucao, req.admin!.id, id],
    );
    await audit(tx, req.admin!.id, 'resolver_contestacao', 'contestation', id, { status: body.status });
  });
  res.json({ ok: true });
});

// ------------------------------------------------------------------ Histórico (auditoria)
adminRouter.get('/audit-logs', async (req, res) => {
  const db = await getDb();
  const page = Math.max(1, Number(req.query.pagina ?? 1) || 1);
  const rows = await db.query(
    `SELECT l.*, au.email FROM audit_logs l LEFT JOIN admin_users au ON au.id = l.admin_id
      ORDER BY l.created_at DESC LIMIT 51 OFFSET $1`,
    [(page - 1) * 50],
  );
  res.json({
    pagina: page,
    temMais: rows.length > 50,
    itens: rows.slice(0, 50).map((l: any) => ({
      id: l.id,
      admin: l.email,
      acao: l.action,
      entidade: l.entity_type,
      entidadeId: l.entity_id,
      detalhes: l.details,
      data: l.created_at,
    })),
  });
});

// ------------------------------------------------------------------ Usuários (somente admin)
const userSchema = z.object({
  email: z.email().max(200),
  senha: z.string().min(12, 'A senha precisa ter pelo menos 12 caracteres.').max(200),
  papel: z.enum(['admin', 'moderator']),
});

adminRouter.post('/users', requireRole('admin'), async (req, res) => {
  const body = parseBody(userSchema, req.body);
  const db = await getDb();
  const hash = await bcrypt.hash(body.senha, 12);
  const id = await db.transaction(async (tx) => {
    const exists = await tx.query('SELECT 1 FROM admin_users WHERE lower(email) = lower($1)', [body.email]);
    if (exists.length) throw new HttpError(409, 'Já existe um usuário com esse e-mail.', 'duplicado');
    const row = (
      await tx.query('INSERT INTO admin_users (email, password_hash, role) VALUES ($1, $2, $3) RETURNING id', [
        body.email.toLowerCase(),
        hash,
        body.papel,
      ])
    )[0];
    await audit(tx, req.admin!.id, 'criar_usuario', 'admin_user', row.id, { papel: body.papel });
    return row.id;
  });
  res.status(201).json({ id });
});
