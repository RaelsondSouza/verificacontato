const env = process.env;
const isProduction = env.NODE_ENV === 'production' || env.VERCEL_ENV === 'production';

/** Segredo de sessão: da variável de ambiente ou, se ausente, gerado e guardado no banco (ver db/secrets.ts). */
function sessionSecret(): string {
  const s = env.SESSION_SECRET;
  return s && s.length >= 32 ? s : '';
}

export const config = {
  isProduction,
  isVercel: Boolean(env.VERCEL),
  port: Number(env.PORT ?? 3001),
  databaseUrl: env.DATABASE_URL || env.POSTGRES_URL || '',
  sessionSecret: sessionSecret(),
  ipHashSalt: env.IP_HASH_SALT || '',
  allowedOrigins: (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  geminiApiKey: env.GEMINI_API_KEY ?? '',
  geminiModel: env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  aiDailyLimit: Number(env.AI_DAILY_LIMIT ?? 300),
  aiTimeoutMs: Number(env.AI_TIMEOUT_MS ?? 20000),
  adminBootstrapEmail: env.ADMIN_BOOTSTRAP_EMAIL ?? '',
  adminBootstrapPassword: env.ADMIN_BOOTSTRAP_PASSWORD ?? '',
  cronSecret: env.CRON_SECRET ?? '',
};

