import { getDb } from '../db/index.js';
import { PUBLIC_REPORT_STATUSES, REPORT_CATEGORIES, CONTACT_CHANNELS } from '../../../shared/constants.js';
import { formatDigits, kindOf, type ParsedPhone } from '../../../shared/phone.js';

export interface LookupResult {
  telefone: { digitos: string; formatado: string; tipo: string };
  oficial: Array<{
    instituicao: string;
    instituicaoId: number;
    site: string | null;
    tipoContato: string;
    descricao: string | null;
    fonte: string;
    dataConsultaFonte: string;
    ultimaVerificacao: string;
  }>;
  relatos: {
    total: number;
    analisados: number;
    aguardandoAnalise: number;
    categorias: Array<{ categoria: string; rotulo: string; quantidade: number }>;
    canais: Array<{ canal: string; rotulo: string; quantidade: number }>;
    primeiroMes: string | null;
    ultimoMes: string | null;
    porMes: Array<{ mes: string; quantidade: number }>;
  };
  alertas: Array<{
    natureza: string;
    justificativa: string;
    origem: string;
    dataAnalise: string;
    situacao: string;
  }>;
  instituicaoSelecionada: null | {
    id: number;
    nome: string;
    site: string | null;
    numeroPertenceAInstituicao: boolean;
    telefonesOficiais: Array<{ formatado: string; tipoContato: string; fonte: string }>;
  };
}

const month = (d: string | Date | null) => (d ? new Date(d).toISOString().slice(0, 7) : null);
const day = (d: string | Date) => new Date(d).toISOString().slice(0, 10);

/** A consulta NÃO é armazenada: o número pesquisado não é registrado no banco. */
export async function lookupPhone(phone: ParsedPhone, institutionId?: number | null): Promise<LookupResult> {
  const db = await getDb();
  const n = phone.digits;

  const [official, agg, cats, chans, monthly, alerts] = await Promise.all([
    db.query(
      `SELECT op.*, i.name AS institution_name, i.website
         FROM official_phones op JOIN institutions i ON i.id = op.institution_id
        WHERE op.phone_number = $1 AND op.verification_status = 'verificado' AND i.is_active
        ORDER BY i.name`,
      [n],
    ),
    db.query(
      `SELECT count(*)::int AS total,
              count(*) FILTER (WHERE moderation_status = 'analisada')::int AS analisados,
              min(coalesce(incident_date::timestamptz, created_at)) AS primeiro,
              max(coalesce(incident_date::timestamptz, created_at)) AS ultimo
         FROM reports WHERE phone_number = $1 AND NOT is_hidden AND moderation_status = ANY($2)`,
      [n, PUBLIC_REPORT_STATUSES],
    ),
    db.query(
      `SELECT category, count(*)::int AS qtd FROM reports
        WHERE phone_number = $1 AND NOT is_hidden AND moderation_status = ANY($2)
        GROUP BY category ORDER BY qtd DESC`,
      [n, PUBLIC_REPORT_STATUSES],
    ),
    db.query(
      `SELECT contact_channel, count(*)::int AS qtd FROM reports
        WHERE phone_number = $1 AND NOT is_hidden AND moderation_status = ANY($2)
        GROUP BY contact_channel ORDER BY qtd DESC`,
      [n, PUBLIC_REPORT_STATUSES],
    ),
    db.query(
      `SELECT to_char(date_trunc('month', created_at), 'YYYY-MM') AS mes, count(*)::int AS qtd FROM reports
        WHERE phone_number = $1 AND NOT is_hidden AND moderation_status = ANY($2)
          AND created_at > now() - interval '12 months'
        GROUP BY 1 ORDER BY 1`,
      [n, PUBLIC_REPORT_STATUSES],
    ),
    db.query(
      `SELECT * FROM phone_alerts WHERE phone_number = $1 AND status = 'ativo' ORDER BY analyzed_at DESC`,
      [n],
    ),
  ]);

  let instituicaoSelecionada: LookupResult['instituicaoSelecionada'] = null;
  if (institutionId) {
    const inst = (await db.query('SELECT id, name, website FROM institutions WHERE id = $1 AND is_active', [institutionId]))[0];
    if (inst) {
      const phones = await db.query(
        `SELECT phone_number, contact_type, source_url FROM official_phones
          WHERE institution_id = $1 AND verification_status = 'verificado' ORDER BY contact_type`,
        [inst.id],
      );
      instituicaoSelecionada = {
        id: inst.id,
        nome: inst.name,
        site: inst.website,
        numeroPertenceAInstituicao: official.some((o: any) => o.institution_id === inst.id),
        telefonesOficiais: phones.map((p: any) => ({
          formatado: formatDigits(p.phone_number, kindOf(p.phone_number) ?? 'fixo'),
          tipoContato: p.contact_type,
          fonte: p.source_url,
        })),
      };
    }
  }

  const a = agg[0] ?? { total: 0, analisados: 0, primeiro: null, ultimo: null };
  return {
    telefone: { digitos: n, formatado: phone.formatted, tipo: phone.kind },
    oficial: official.map((o: any) => ({
      instituicao: o.institution_name,
      instituicaoId: o.institution_id,
      site: o.website,
      tipoContato: o.contact_type,
      descricao: o.description,
      fonte: o.source_url,
      dataConsultaFonte: day(o.source_checked_at),
      ultimaVerificacao: day(o.last_verified_at),
    })),
    relatos: {
      total: a.total,
      analisados: a.analisados,
      aguardandoAnalise: a.total - a.analisados,
      categorias: cats.map((c: any) => ({
        categoria: c.category,
        rotulo: REPORT_CATEGORIES[c.category as keyof typeof REPORT_CATEGORIES] ?? c.category,
        quantidade: c.qtd,
      })),
      canais: chans.map((c: any) => ({
        canal: c.contact_channel,
        rotulo: CONTACT_CHANNELS[c.contact_channel as keyof typeof CONTACT_CHANNELS] ?? c.contact_channel,
        quantidade: c.qtd,
      })),
      primeiroMes: month(a.primeiro),
      ultimoMes: month(a.ultimo),
      porMes: monthly.map((m: any) => ({ mes: m.mes, quantidade: m.qtd })),
    },
    alertas: alerts.map((al: any) => ({
      natureza: al.nature,
      justificativa: al.justification,
      origem: al.information_source,
      dataAnalise: day(al.analyzed_at),
      situacao: al.status,
    })),
    instituicaoSelecionada,
  };
}
