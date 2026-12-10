export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
    public field?: string,
  ) {
    super(message);
  }
}

const NETWORK_MESSAGE =
  'Não foi possível conectar. Verifique sua internet e tente novamente.';

export async function api<T>(path: string, options: { method?: string; body?: unknown; signal?: AbortSignal } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method: options.method ?? (options.body ? 'POST' : 'GET'),
      headers: {
        'X-Requested-With': 'VerificaContato',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      },
      credentials: 'same-origin',
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: options.signal,
    });
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') throw err;
    throw new ApiError(NETWORK_MESSAGE, 0, 'rede');
  }
  let data: any = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (!res.ok) {
    throw new ApiError(
      data?.erro ?? 'Algo deu errado. Tente novamente em alguns minutos.',
      res.status,
      data?.codigo,
      data?.detalhes?.campo,
    );
  }
  return data as T;
}

export interface Institution {
  id: number;
  nome: string;
  categoria: string;
  site: string | null;
}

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
  alertas: Array<{ natureza: string; justificativa: string; origem: string; dataAnalise: string; situacao: string }>;
  instituicaoSelecionada: null | {
    id: number;
    nome: string;
    site: string | null;
    numeroPertenceAInstituicao: boolean;
    telefonesOficiais: Array<{ formatado: string; tipoContato: string; fonte: string }>;
  };
}

const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

/** "2026-03" → "março de 2026" */
export function monthLabel(ym: string | null): string {
  if (!ym) return '';
  const [y, m] = ym.split('-').map(Number);
  return `${MONTHS[m - 1]} de ${y}`;
}

/** "2026-03-15" → "15/03/2026" */
export function dateLabel(iso: string | null | undefined): string {
  if (!iso) return '';
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

export function dateTimeLabel(iso: string | null | undefined): string {
  if (!iso) return '';
  return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}
