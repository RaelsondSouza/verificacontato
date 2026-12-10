import { GoogleGenAI } from '@google/genai';
import { config } from '../config.js';
import { getDb } from '../db/index.js';

export class AiUnavailableError extends Error {
  constructor(public reason: 'nao_configurada' | 'cota_diaria' | 'falha' | 'tempo_esgotado') {
    super(`IA indisponível: ${reason}`);
  }
}

let client: GoogleGenAI | null = null;

/** Permite substituir o gerador nos testes automatizados. */
type Generator = (args: GenerateArgs) => Promise<string>;
let generatorOverride: Generator | null = null;
export function setGeneratorForTests(fn: Generator | null) {
  generatorOverride = fn;
}

export function aiConfigured(): boolean {
  return Boolean(generatorOverride || config.geminiApiKey);
}

export interface GenerateArgs {
  system: string;
  messages: Array<{ role: 'user' | 'model'; text: string }>;
  json?: boolean;
  maxOutputTokens?: number;
  temperature?: number;
}

/** Contador diário global: protege a cota gratuita da API. */
async function consumeDailyQuota(): Promise<boolean> {
  const db = await getDb();
  const rows = await db.query<{ calls: number }>(
    `INSERT INTO ai_usage (day, calls) VALUES (CURRENT_DATE, 1)
     ON CONFLICT (day) DO UPDATE SET calls = ai_usage.calls + 1
     RETURNING calls`,
  );
  return Number(rows[0]?.calls ?? 0) <= config.aiDailyLimit;
}

export async function generate(args: GenerateArgs): Promise<string> {
  if (!aiConfigured()) throw new AiUnavailableError('nao_configurada');
  if (!(await consumeDailyQuota())) throw new AiUnavailableError('cota_diaria');
  if (generatorOverride) return generatorOverride(args);

  client ??= new GoogleGenAI({ apiKey: config.geminiApiKey });
  const request = client.models.generateContent({
    model: config.geminiModel,
    contents: args.messages.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
    config: {
      systemInstruction: args.system,
      temperature: args.temperature ?? 0.3,
      maxOutputTokens: args.maxOutputTokens ?? 1200,
      ...(args.json ? { responseMimeType: 'application/json' } : {}),
    },
  });

  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new AiUnavailableError('tempo_esgotado')), config.aiTimeoutMs);
  });
  try {
    const response = await Promise.race([request, timeout]);
    const text = response.text?.trim();
    if (!text) throw new AiUnavailableError('falha');
    return text;
  } catch (err) {
    if (err instanceof AiUnavailableError) throw err;
    // Não registra o conteúdo da conversa, apenas o tipo de falha.
    const status = (err as { status?: number })?.status;
    console.error('[gemini] falha na chamada', status ?? (err instanceof Error ? err.name : ''));
    throw new AiUnavailableError('falha');
  } finally {
    clearTimeout(timer);
  }
}

export function parseJsonLoose<T>(text: string): T | null {
  const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]) as T;
    } catch {
      return null;
    }
  }
}
