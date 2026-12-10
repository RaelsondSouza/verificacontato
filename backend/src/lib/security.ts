import crypto from 'node:crypto';
import type { Request } from 'express';
import { config } from '../config.js';

/** IP real do cliente. Na Vercel o cabeçalho x-real-ip é definido pela própria plataforma. */
export function clientIp(req: Request): string {
  if (config.isVercel) {
    const real = req.headers['x-real-ip'];
    if (typeof real === 'string' && real) return real;
  }
  return req.socket.remoteAddress ?? 'desconhecido';
}

/** Nunca armazenamos o IP: apenas um HMAC com sal secreto, usado para limitar abusos. */
export function hashIp(ip: string): string {
  return crypto.createHmac('sha256', config.ipHashSalt).update(ip).digest('hex').slice(0, 32);
}

export function sha256(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

const PATTERNS: Array<[RegExp, string]> = [
  [/[\w.+-]+@[\w-]+\.[\w.-]+/g, '[e-mail removido]'],
  [/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, '[documento removido]'], // CPF
  [/\b\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}\b/g, '[documento removido]'], // CNPJ
  [/\b(?:\d[ -]?){13,19}\b/g, '[número removido]'], // cartões e contas longas
  [/(senha|password|c[oó]digo|token)\s*[:=]\s*\S+/gi, '$1 [removido]'],
  [/(senha|c[oó]digo)\s+(?:é\s+|era\s+)?\d{3,}/gi, '$1 [removido]'],
  [/https?:\/\/\S+/gi, '[link removido]'],
];

/** Remove dados pessoais e sensíveis de textos livres antes de armazenar ou enviar à IA. */
export function redactSensitive(text: string): string {
  let out = text;
  for (const [re, rep] of PATTERNS) out = out.replace(re, rep);
  // Telefones dentro do texto (exceto o número denunciado, que já é armazenado à parte)
  out = out.replace(/\(?\b\d{2}\)?[\s-]?9?\d{4}[\s-]?\d{4}\b/g, '[telefone removido]');
  return out;
}

/** Remove caracteres de controle e limita espaços. */
export function cleanText(text: string, max: number): string {
  return text
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[ \t]{3,}/g, '  ')
    .trim()
    .slice(0, max);
}

/** Pontuação simples de spam (não é decisão final: só ajuda a priorizar a moderação). */
export function spamScore(text: string | null | undefined): number {
  if (!text) return 0;
  let score = 0;
  if (/https?:\/\//i.test(text)) score += 3;
  if (/(.)\1{6,}/.test(text)) score += 2;
  const letters = text.replace(/[^a-zA-ZÀ-ú]/g, '');
  if (letters.length > 20 && letters === letters.toUpperCase()) score += 1;
  if (/(compre|promo[cç][aã]o|ganhe dinheiro|clique aqui|bit\.ly)/i.test(text)) score += 3;
  return score;
}
