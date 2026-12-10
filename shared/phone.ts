/**
 * Regras de telefone brasileiro usadas no frontend e no backend.
 * Forma canônica: somente dígitos, sem +55 e sem código de operadora.
 */

export type PhoneKind = 'celular' | 'fixo' | 'nao_geografico' | 'servico_capitais';

export type PhoneError =
  | 'vazio'
  | 'sem_ddd'
  | 'curto'
  | 'longo'
  | 'ddd_invalido'
  | 'celular_sem_nove'
  | 'formato_invalido';

export interface ParsedPhone {
  digits: string;
  kind: PhoneKind;
  formatted: string;
}

export type ParseResult = { ok: true; phone: ParsedPhone } | { ok: false; error: PhoneError };

/** DDDs válidos no Brasil (Anatel). */
export const VALID_DDDS = new Set([
  '11', '12', '13', '14', '15', '16', '17', '18', '19',
  '21', '22', '24', '27', '28',
  '31', '32', '33', '34', '35', '37', '38',
  '41', '42', '43', '44', '45', '46', '47', '48', '49',
  '51', '53', '54', '55',
  '61', '62', '63', '64', '65', '66', '67', '68', '69',
  '71', '73', '74', '75', '77', '79',
  '81', '82', '83', '84', '85', '86', '87', '88', '89',
  '91', '92', '93', '94', '95', '96', '97', '98', '99',
]);

const NON_GEO = /^0(300|500|800|900)/;
const CAPITALS = /^(30|40)\d{2}/;

export const PHONE_ERROR_MESSAGES: Record<PhoneError, string> = {
  vazio: 'Digite o número de telefone.',
  sem_ddd: 'Falta o DDD. Digite os 2 números da cidade antes do telefone. Exemplo: (11) 98765-4321.',
  curto: 'O número está incompleto. Confira se faltam dígitos.',
  longo: 'O número tem dígitos a mais. Confira o que foi digitado.',
  ddd_invalido: 'O DDD (2 primeiros números) não existe no Brasil. Confira o que foi digitado.',
  celular_sem_nove: 'Números de celular têm 9 dígitos depois do DDD e começam com 9. Exemplo: (11) 98765-4321.',
  formato_invalido: 'Esse número não parece um telefone brasileiro válido. Confira o que foi digitado.',
};

export function onlyDigits(value: string | null | undefined): string {
  return (value ?? '').replace(/\D/g, '');
}

/** Remove +55, código de operadora (0 + XX) e o zero de longa distância. */
export function stripPrefixes(input: string): string {
  let d = input;
  if ((d.length === 12 || d.length === 13) && d.startsWith('55')) d = d.slice(2);
  if ((d.length === 13 || d.length === 14) && d.startsWith('0') && !NON_GEO.test(d)) d = d.slice(3);
  if ((d.length === 11 || d.length === 12) && d.startsWith('0') && !NON_GEO.test(d)) d = d.slice(1);
  return d;
}

export function formatDigits(d: string, kind: PhoneKind): string {
  switch (kind) {
    case 'celular':
      return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    case 'fixo':
      return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    case 'nao_geografico':
      return `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}`;
    case 'servico_capitais':
      return `${d.slice(0, 4)}-${d.slice(4)}`;
  }
}

export function parsePhone(input: string | null | undefined): ParseResult {
  const raw = onlyDigits(input);
  if (!raw) return { ok: false, error: 'vazio' };
  const d = stripPrefixes(raw);

  if (NON_GEO.test(d)) {
    if (d.length < 10) return { ok: false, error: 'curto' };
    if (d.length > 11) return { ok: false, error: 'longo' };
    return ok(d, 'nao_geografico');
  }

  if (CAPITALS.test(d) && d.length <= 8) {
    if (d.length < 8) return { ok: false, error: 'curto' };
    return ok(d, 'servico_capitais');
  }

  if (d.length === 8 || d.length === 9) return { ok: false, error: 'sem_ddd' };
  if (d.length < 10) return { ok: false, error: 'curto' };
  if (d.length > 11) return { ok: false, error: 'longo' };

  const ddd = d.slice(0, 2);
  if (!VALID_DDDS.has(ddd)) return { ok: false, error: 'ddd_invalido' };
  const first = d[2];

  if (d.length === 11) {
    if (first !== '9') return { ok: false, error: 'formato_invalido' };
    return ok(d, 'celular');
  }
  // 10 dígitos
  if (first >= '2' && first <= '5') return ok(d, 'fixo');
  if (first >= '6' && first <= '9') return { ok: false, error: 'celular_sem_nove' };
  return { ok: false, error: 'formato_invalido' };
}

function ok(digits: string, kind: PhoneKind): ParseResult {
  return { ok: true, phone: { digits, kind, formatted: formatDigits(digits, kind) } };
}

/** Máscara progressiva aplicada enquanto a pessoa digita. */
export function maskPhoneInput(raw: string): string {
  let d = onlyDigits(raw);
  if (d.startsWith('0')) {
    d = d.slice(0, 11);
    return [d.slice(0, 4), d.slice(4, 7), d.slice(7)].filter(Boolean).join(' ');
  }
  if (/^[34]0/.test(d)) {
    d = d.slice(0, 8);
    return d.length > 4 ? `${d.slice(0, 4)}-${d.slice(4)}` : d;
  }
  d = d.slice(0, 11);
  if (d.length === 0) return '';
  if (d.length <= 2) return `(${d}`;
  const ddd = d.slice(0, 2);
  const rest = d.slice(2);
  const split = rest.length > 8 ? 5 : 4;
  const num = rest.length > split ? `${rest.slice(0, split)}-${rest.slice(split)}` : rest;
  return `(${ddd}) ${num}`;
}

/** Oculta parte de números que podem pertencer a pessoas físicas. */
export function maskForPublic(digits: string, kind: PhoneKind): string {
  if (kind === 'celular') return `(${digits.slice(0, 2)}) ${digits[2]}****-${digits.slice(7)}`;
  if (kind === 'fixo') return `(${digits.slice(0, 2)}) ****-${digits.slice(6)}`;
  return formatDigits(digits, kind);
}

export function kindOf(digits: string): PhoneKind | null {
  const r = parsePhone(digits);
  return r.ok ? r.phone.kind : null;
}

export const PHONE_KIND_LABELS: Record<PhoneKind, string> = {
  celular: 'Celular',
  fixo: 'Telefone fixo',
  nao_geografico: 'Número 0800 / 0300 (nacional)',
  servico_capitais: 'Número de atendimento para capitais (3003 / 4004)',
};
