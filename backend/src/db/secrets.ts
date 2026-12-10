import crypto from 'node:crypto';
import { config } from '../config.js';
import type { Db } from './index.js';

/**
 * Garante os segredos da aplicação. Se SESSION_SECRET não estiver definido, um valor aleatório é
 * gerado uma única vez e guardado na tabela app_settings (compartilhado entre instâncias serverless).
 */
export async function ensureSecrets(db: Db): Promise<void> {
  if (!config.sessionSecret) {
    const generated = crypto.randomBytes(48).toString('hex');
    await db.query('INSERT INTO app_settings (key, value) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING', [
      'session_secret',
      generated,
    ]);
    const rows = await db.query<{ value: string }>('SELECT value FROM app_settings WHERE key = $1', ['session_secret']);
    config.sessionSecret = rows[0].value;
  }
  if (!config.ipHashSalt) {
    config.ipHashSalt = crypto.createHash('sha256').update(`ip:${config.sessionSecret}`).digest('hex');
  }
}
