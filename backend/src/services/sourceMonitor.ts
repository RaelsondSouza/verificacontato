import { getDb, type Queryable } from '../db/index.js';
import { audit } from './audit.js';
import { AiUnavailableError, generate, parseJsonLoose } from './gemini.js';
import { onlyDigits, parsePhone } from '../../../shared/phone.js';

/**
 * Verificação diária das fontes oficiais.
 *
 * Para cada página oficial já cadastrada como fonte de algum telefone:
 *  1. respeita o robots.txt do site e qualquer bloqueio (403, 429, desafios): nunca tenta contornar;
 *  2. lê a página e extrai, sem IA, os telefones que aparecem literalmente no texto;
 *  3. compara com a base e cria SUGESTÕES: "novo" (está na página e não na base) ou "sumiu"
 *     (está na base com esta fonte e não aparece mais na página);
 *  4. a IA (opcional) só ajuda a dar nome ao tipo de contato dos números novos, a partir de trechos da página.
 *
 * Nada é publicado automaticamente: um administrador aprova ou rejeita cada sugestão no painel.
 * Números que continuam na página têm a data de verificação atualizada.
 */

export const BOT_USER_AGENT = 'VerificaContatoBot/1.0 (+https://verificacontato.vercel.app/sobre)';
const BOT_TOKEN = 'verificacontatobot';
const FETCH_TIMEOUT_MS = 12_000;
const MAX_REDIRECTS = 5;
const MAX_BODY_CHARS = 5_000_000;
/** Execuções agendadas: no máximo uma a cada 20 horas, mesmo que a rota seja chamada mais vezes. */
const SCHEDULED_MIN_INTERVAL_HOURS = 20;

export type FetchLike = (url: string, init: RequestInit) => Promise<Response>;
let fetchOverride: FetchLike | null = null;
/** Testes: substitui o acesso à internet por respostas simuladas. */
export function setFetchForTests(fn: FetchLike | null) {
  fetchOverride = fn;
}
const doFetch: FetchLike = (url, init) => (fetchOverride ?? fetch)(url, init);

/** Extração determinística (sem IA) de padrões de telefone brasileiros em um texto. */
export function extractLiteralPhones(text: string): string[] {
  const re = /(?:\+?55\s?)?(?:\(?0?\d{2}\)?\s?)?\d{4,5}[\s.-]?\d{4}|0[3589]00[\s.-]?\d{3}[\s.-]?\d{3,4}|[34]00\d[\s.-]?\d{4}/g;
  return text.match(re) ?? [];
}

/** Telefones válidos (dígitos normalizados) encontrados literalmente no texto. */
export function phonesInText(text: string): string[] {
  const set = new Set<string>();
  for (const raw of extractLiteralPhones(text)) {
    const p = parsePhone(raw);
    if (p.ok) set.add(p.phone.digits);
  }
  return [...set].sort();
}

// ------------------------------------------------------------------ HTML → texto

const ENTITIES: Record<string, string> = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", ndash: '-', mdash: '-' };
function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === '#') {
      const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) && code < 0x110000 ? String.fromCodePoint(code) : ' ';
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

/** Texto visível da página (sem scripts e estilos). */
export function htmlToText(html: string): string {
  return decodeEntities(
    html
      .replace(/<(script|style|noscript|template|svg)\b[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<br\s*\/?>|<\/(p|div|li|tr|h\d|td|th|section|article)>/gi, '\n')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/[ \t\r\f\v]+/g, ' ')
    .replace(/\n\s*/g, '\n')
    .trim();
}

/**
 * Textos guardados em atributos das tags (ex.: data-description, title, aria-label). Sites feitos com
 * componentes, como o do Banco do Brasil, publicam parte do conteúdo visível assim.
 */
export function htmlAttributeText(html: string): string {
  const out: string[] = [];
  const withoutScripts = html.replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, ' ');
  for (const tag of withoutScripts.match(/<[a-z][^>]*>/gi) ?? []) {
    for (const m of tag.matchAll(/\s(?:data-[\w-]+|title|aria-label|alt|content|description|text|label)\s*=\s*("([^"]*)"|'([^']*)')/gi)) {
      const v = m[2] ?? m[3] ?? '';
      // Só frases de verdade: ignora códigos internos (sem espaço) e endereços de links/imagens.
      if (!/\d{4}/.test(v) || !/\s/.test(v.trim()) || /:\/\/|^\s*\//.test(v)) continue;
      out.push(decodeEntities(v.replace(/<[^>]+>/g, ' ')));
    }
  }
  return out.join('\n|\n');
}

/** Texto completo, incluindo o conteúdo de scripts (páginas que montam o conteúdo via JavaScript). */
function htmlToTextWithScripts(html: string): string {
  return decodeEntities(html.replace(/<style\b[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\\u002d/gi, '-');
}

// ------------------------------------------------------------------ robots.txt

interface RobotsRule {
  allow: boolean;
  pattern: string;
}

/** Regras do robots.txt aplicáveis ao nosso robô (grupo próprio, senão o grupo "*"). */
export function robotsRulesFor(robotsTxt: string, token = BOT_TOKEN): RobotsRule[] {
  const groups: Array<{ agents: string[]; rules: RobotsRule[] }> = [];
  let current: { agents: string[]; rules: RobotsRule[] } | null = null;
  let lastWasAgent = false;
  for (const rawLine of robotsTxt.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, '').trim();
    const m = /^([a-z-]+)\s*:\s*(.*)$/i.exec(line);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const value = m[2].trim();
    if (key === 'user-agent') {
      if (!current || !lastWasAgent) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
    } else if ((key === 'allow' || key === 'disallow') && current) {
      lastWasAgent = false;
      if (value) current.rules.push({ allow: key === 'allow', pattern: value });
    } else {
      lastWasAgent = false;
    }
  }
  const own = groups.filter((g) => g.agents.some((a) => a !== '*' && token.includes(a)));
  const chosen = own.length ? own : groups.filter((g) => g.agents.includes('*'));
  return chosen.flatMap((g) => g.rules);
}

function patternMatches(pattern: string, path: string): boolean {
  const anchored = pattern.endsWith('$');
  const body = anchored ? pattern.slice(0, -1) : pattern;
  const re = new RegExp('^' + body.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + (anchored ? '$' : ''));
  return re.test(path);
}

/** A regra mais específica (mais longa) vence; em empate, "allow" vence. Sem regra, é permitido. */
export function robotsAllows(rules: RobotsRule[], pathWithQuery: string): boolean {
  let best: RobotsRule | null = null;
  for (const r of rules) {
    if (!patternMatches(r.pattern, pathWithQuery)) continue;
    if (!best || r.pattern.length > best.pattern.length || (r.pattern.length === best.pattern.length && r.allow)) best = r;
  }
  return best ? best.allow : true;
}

// ------------------------------------------------------------------ Leitura da página

type PageResult =
  | { ok: true; html: string; httpStatus: number }
  | { ok: false; status: 'bloqueado' | 'erro'; httpStatus: number | null; message: string };

function isPublicHttpsUrl(u: URL): boolean {
  if (u.protocol !== 'https:') return false;
  const h = u.hostname.toLowerCase();
  if (h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal')) return false;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(h) || h.includes(':')) return false; // sem IPs literais
  return true;
}

async function fetchWithTimeout(url: string, headers: Record<string, string>): Promise<Response> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  try {
    return await doFetch(url, { headers, redirect: 'manual', signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Lê uma página como um navegador comum faria com cookies simples (alguns sites, como a Caixa, gravam
 * um cookie e redirecionam). Não contorna bloqueios: 401/403/429 e desafios anti-robô encerram a leitura.
 */
async function fetchPage(startUrl: string): Promise<PageResult> {
  const cookies = new Map<string, string>();
  let url = startUrl;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const u = new URL(url);
    if (!isPublicHttpsUrl(u)) return { ok: false, status: 'erro', httpStatus: null, message: 'Endereço não permitido (apenas https público).' };
    let res: Response;
    try {
      res = await fetchWithTimeout(url, {
        'User-Agent': BOT_USER_AGENT,
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.5',
        'Accept-Language': 'pt-BR,pt;q=0.9',
        ...(cookies.size ? { Cookie: [...cookies].map(([k, v]) => `${k}=${v}`).join('; ') } : {}),
      });
    } catch (err) {
      const aborted = err instanceof Error && err.name === 'AbortError';
      return { ok: false, status: 'erro', httpStatus: null, message: aborted ? 'O site demorou demais para responder.' : 'Não foi possível conectar ao site.' };
    }
    const setCookies = typeof res.headers.getSetCookie === 'function' ? res.headers.getSetCookie() : [];
    for (const c of setCookies) {
      const [pair] = c.split(';');
      const i = pair.indexOf('=');
      if (i > 0) cookies.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim());
    }
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (!loc) return { ok: false, status: 'erro', httpStatus: res.status, message: 'Redirecionamento sem destino.' };
      url = new URL(loc, url).toString();
      continue;
    }
    if ([401, 403, 429].includes(res.status)) {
      return { ok: false, status: 'bloqueado', httpStatus: res.status, message: 'O site bloqueia leitura automática. Confira esta fonte manualmente.' };
    }
    if (!res.ok) return { ok: false, status: 'erro', httpStatus: res.status, message: `O site respondeu com erro ${res.status}.` };
    const type = res.headers.get('content-type') ?? '';
    if (type && !/html|text/i.test(type)) return { ok: false, status: 'erro', httpStatus: res.status, message: 'A fonte não é uma página de texto.' };
    const html = (await res.text()).slice(0, MAX_BODY_CHARS);
    return { ok: true, html, httpStatus: res.status };
  }
  return { ok: false, status: 'erro', httpStatus: null, message: 'Redirecionamentos demais.' };
}

/** robots.txt por site, lido uma vez por execução. 4xx = sem restrições; falha de rede ou 5xx = não lê o site. */
async function loadRobots(origin: string): Promise<RobotsRule[] | 'indisponivel'> {
  try {
    const res = await fetchWithTimeout(`${origin}/robots.txt`, { 'User-Agent': BOT_USER_AGENT });
    if (res.status >= 500) return 'indisponivel';
    if (!res.ok) return [];
    return robotsRulesFor((await res.text()).slice(0, 500_000));
  } catch {
    return 'indisponivel';
  }
}

// ------------------------------------------------------------------ IA: rótulos dos números novos

function excerptsAround(text: string, digitsList: string[]): string {
  const parts: string[] = [];
  for (const d of digitsList) {
    // Encontra a ocorrência do número com qualquer separação entre os dígitos.
    const re = new RegExp(d.split('').join('[\\s().-]*'));
    const m = re.exec(text);
    if (!m) continue;
    const start = Math.max(0, m.index - 250);
    parts.push(text.slice(start, m.index + m[0].length + 250).replace(/\s+/g, ' '));
  }
  return parts.join('\n---\n').slice(0, 12_000);
}

async function labelWithAi(
  institution: string,
  text: string,
  newDigits: string[],
): Promise<{ used: boolean; labels: Map<string, { tipo: string; descricao: string }> }> {
  const labels = new Map<string, { tipo: string; descricao: string }>();
  if (!newDigits.length) return { used: false, labels };
  try {
    const raw = await generate({
      system: `Você ajuda a revisar telefones publicados na página oficial da instituição "${institution}".
Recebe trechos da página e uma lista de números. Para cada número da lista, diga o tipo de contato conforme o texto
(ex.: SAC, Ouvidoria, Capitais e regiões metropolitanas, Deficiência auditiva) e uma observação curta do texto (horário etc.).
Responda SOMENTE com JSON: {"telefones":[{"digitos":"<exatamente como na lista>","tipo_contato":"...","descricao":"..."}]}
Regras: use apenas números da lista. Nunca invente números, tipos ou horários que não estejam no texto. Se não souber, deixe vazio.`,
      messages: [{ role: 'user', text: JSON.stringify({ numeros: newDigits, trechos: excerptsAround(text, newDigits) }) }],
      json: true,
      maxOutputTokens: 1500,
      temperature: 0,
    });
    const parsed = parseJsonLoose<{ telefones?: Array<{ digitos?: string; tipo_contato?: string; descricao?: string }> }>(raw);
    for (const t of parsed?.telefones ?? []) {
      const d = onlyDigits(String(t.digitos ?? ''));
      if (!newDigits.includes(d)) continue; // a IA não pode acrescentar números
      labels.set(d, { tipo: String(t.tipo_contato ?? '').slice(0, 120).trim(), descricao: String(t.descricao ?? '').slice(0, 300).trim() });
    }
    return { used: true, labels };
  } catch (err) {
    if (err instanceof AiUnavailableError) return { used: false, labels };
    throw err;
  }
}

// ------------------------------------------------------------------ Execução

export interface SourceCheckResult {
  instituicao: string;
  fonte: string;
  status: 'ok' | 'bloqueado' | 'erro' | 'ilegivel';
  encontrados: number;
  novos: number;
  sumiram: number;
  mensagem: string | null;
}

export interface RunSummary {
  executada: boolean;
  motivo?: string;
  fontes: SourceCheckResult[];
  sugestoesCriadas: number;
}

async function checkSource(
  db: Queryable,
  src: { institution_id: number; name: string; source_url: string },
  robotsCache: Map<string, Promise<RobotsRule[] | 'indisponivel'>>,
  runType: 'agendada' | 'manual',
): Promise<SourceCheckResult & { created: number }> {
  const base = { instituicao: src.name, fonte: src.source_url, encontrados: 0, novos: 0, sumiram: 0 };
  const record = async (r: SourceCheckResult, httpStatus: number | null, found: string[], aiUsed: boolean) => {
    await db.query(
      `INSERT INTO source_checks (institution_id, source_url, status, http_status, phones_found, new_count, missing_count, ai_used, message, run_type)
       VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7, $8, $9, $10)`,
      [src.institution_id, src.source_url, r.status, httpStatus, JSON.stringify(found), r.novos, r.sumiram, aiUsed, r.mensagem, runType],
    );
  };

  const url = new URL(src.source_url);
  if (!robotsCache.has(url.origin)) robotsCache.set(url.origin, loadRobots(url.origin));
  const robots = await robotsCache.get(url.origin)!;
  if (robots === 'indisponivel') {
    const r = { ...base, status: 'erro' as const, mensagem: 'Não foi possível ler as regras de acesso do site (robots.txt). Tentaremos de novo amanhã.' };
    await record(r, null, [], false);
    return { ...r, created: 0 };
  }
  if (!robotsAllows(robots, url.pathname + url.search)) {
    const r = { ...base, status: 'bloqueado' as const, mensagem: 'As regras do site (robots.txt) não permitem leitura automática desta página. Confira manualmente.' };
    await record(r, null, [], false);
    return { ...r, created: 0 };
  }

  const page = await fetchPage(src.source_url);
  if (!page.ok) {
    const r = { ...base, status: page.status, mensagem: page.message };
    await record(r, page.httpStatus, [], false);
    return { ...r, created: 0 };
  }

  // Texto visível + textos de atributos das tags (conteúdo de componentes).
  let text = htmlToText(page.html) + '\n' + htmlAttributeText(page.html);
  let found = phonesInText(text);
  let note: string | null = null;
  if (!found.length) {
    // Páginas montadas por JavaScript: os números ficam nos dados da página, não no texto visível.
    text = htmlToTextWithScripts(page.html);
    found = phonesInText(text);
    if (found.length) note = 'Números lidos dos dados da página (conteúdo montado por JavaScript).';
  }
  if (!found.length) {
    const r = { ...base, status: 'ilegivel' as const, mensagem: 'A página abriu, mas nenhum telefone foi encontrado nela. Pode ter mudado de endereço: confira manualmente.' };
    await record(r, page.httpStatus, [], false);
    return { ...r, created: 0 };
  }

  const registered = await db.query<{ id: number; phone_number: string; source_url: string; verification_status: string }>(
    'SELECT id, phone_number, source_url, verification_status FROM official_phones WHERE institution_id = $1',
    [src.institution_id],
  );
  const knownForInstitution = new Set(registered.map((r) => r.phone_number));
  const rejectedRecently = new Set(
    (
      await db.query<{ phone_number: string; kind: string }>(
        `SELECT phone_number, kind FROM phone_suggestions
          WHERE institution_id = $1 AND source_url = $2 AND status = 'rejeitada' AND (kind = 'novo' OR reviewed_at > now() - interval '30 days')`,
        [src.institution_id, src.source_url],
      )
    ).map((r) => `${r.kind}:${r.phone_number}`),
  );
  // Para decidir que um número "sumiu", olha a página inteira, inclusive os dados usados pelo JavaScript:
  // alguns bancos (ex.: Banco do Brasil) mostram parte dos telefones só depois que a página é montada.
  const allDigits = onlyDigits(text) + '|' + onlyDigits(htmlToTextWithScripts(page.html)) + '|' + onlyDigits(page.html);
  const fromThisSource = registered.filter((r) => r.source_url === src.source_url && r.verification_status === 'verificado');

  const newDigits = found.filter((d) => !knownForInstitution.has(d) && !rejectedRecently.has(`novo:${d}`));
  // "Sumiu" só quando os dígitos não aparecem em lugar nenhum da página (evita alarme por formatação diferente).
  const missing = fromThisSource.filter((r) => !found.includes(r.phone_number) && !allDigits.includes(r.phone_number) && !rejectedRecently.has(`sumiu:${r.phone_number}`));
  const stillListed = fromThisSource.filter((r) => found.includes(r.phone_number) || allDigits.includes(r.phone_number)).map((r) => r.id);

  if (stillListed.length) {
    await db.query(
      'UPDATE official_phones SET last_verified_at = now(), source_checked_at = CURRENT_DATE, updated_at = now() WHERE id = ANY($1::int[])',
      [stillListed],
    );
  }

  const ai = await labelWithAi(src.name, text, newDigits);
  let created = 0;
  for (const d of newDigits) {
    const label = ai.labels.get(d);
    const rows = await db.query(
      `INSERT INTO phone_suggestions (institution_id, phone_number, kind, contact_type, description, source_url, ai_used)
       VALUES ($1, $2, 'novo', $3, $4, $5, $6)
       ON CONFLICT (institution_id, phone_number, kind, source_url) WHERE status = 'pendente' DO NOTHING RETURNING id`,
      [src.institution_id, d, label?.tipo || null, label?.descricao || null, src.source_url, Boolean(label)],
    );
    created += rows.length;
  }
  for (const m of missing) {
    const rows = await db.query(
      `INSERT INTO phone_suggestions (institution_id, phone_number, kind, source_url, official_phone_id)
       VALUES ($1, $2, 'sumiu', $3, $4)
       ON CONFLICT (institution_id, phone_number, kind, source_url) WHERE status = 'pendente' DO NOTHING RETURNING id`,
      [src.institution_id, m.phone_number, src.source_url, m.id],
    );
    created += rows.length;
  }

  const r: SourceCheckResult = { ...base, status: 'ok', encontrados: found.length, novos: newDigits.length, sumiram: missing.length, mensagem: note };
  await record(r, page.httpStatus, found, ai.used);
  return { ...r, created };
}

export async function runSourceCheck(runType: 'agendada' | 'manual', adminId: number | null = null): Promise<RunSummary> {
  const db = await getDb();
  if (runType === 'agendada') {
    const last = await db.query<{ recent: boolean }>(
      `SELECT EXISTS (SELECT 1 FROM source_checks WHERE run_type = 'agendada'
                       AND checked_at > now() - make_interval(hours => $1)) AS recent`,
      [SCHEDULED_MIN_INTERVAL_HOURS],
    );
    if (last[0]?.recent) return { executada: false, motivo: 'A verificação agendada já rodou nas últimas 20 horas.', fontes: [], sugestoesCriadas: 0 };
  }

  const sources = await db.query<{ institution_id: number; name: string; source_url: string }>(
    `SELECT DISTINCT op.institution_id, i.name, op.source_url
       FROM official_phones op JOIN institutions i ON i.id = op.institution_id
      WHERE i.is_active AND op.verification_status <> 'removido'
      ORDER BY i.name, op.source_url`,
  );
  const robotsCache = new Map<string, Promise<RobotsRule[] | 'indisponivel'>>();
  const results = await Promise.all(
    sources.map((s) =>
      checkSource(db, s, robotsCache, runType).catch(async (err) => {
        console.error('[verificacao-fontes]', s.source_url, err instanceof Error ? err.message : err);
        const r: SourceCheckResult = { instituicao: s.name, fonte: s.source_url, status: 'erro', encontrados: 0, novos: 0, sumiram: 0, mensagem: 'Falha inesperada ao verificar esta fonte.' };
        await db
          .query(
            `INSERT INTO source_checks (institution_id, source_url, status, message, run_type) VALUES ($1, $2, 'erro', $3, $4)`,
            [s.institution_id, s.source_url, r.mensagem, runType],
          )
          .catch(() => undefined);
        return { ...r, created: 0 };
      }),
    ),
  );
  const sugestoesCriadas = results.reduce((n, r) => n + r.created, 0);
  await audit(db, adminId, 'verificacao_fontes', 'source_check', null, {
    tipo: runType,
    fontes: results.length,
    lidas: results.filter((r) => r.status === 'ok').length,
    sugestoesCriadas,
  });
  return { executada: true, fontes: results.map(({ created: _c, ...r }) => r), sugestoesCriadas };
}
