/**
 * Cria um usuário administrativo.
 * Uso:  npm run admin:create -- email@exemplo.com [admin|moderator]
 * A senha é lida de forma oculta no terminal (ou da variável NEW_ADMIN_PASSWORD), nunca de argumentos.
 */
import bcrypt from 'bcryptjs';
import readline from 'node:readline';
import { getDb } from '../db/index.js';
import { audit } from '../services/audit.js';

const [email, role = 'admin'] = process.argv.slice(2);
if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !['admin', 'moderator'].includes(role)) {
  console.error('Uso: npm run admin:create -- email@exemplo.com [admin|moderator]');
  process.exit(1);
}

async function askHidden(question: string): Promise<string> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  const anyRl = rl as unknown as { _writeToOutput: (s: string) => void; output: NodeJS.WriteStream };
  let muted = false;
  anyRl._writeToOutput = (s: string) => {
    if (!muted) anyRl.output.write(s);
  };
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write('\n');
      resolve(answer);
    });
    muted = true;
  });
}

const password = process.env.NEW_ADMIN_PASSWORD || (await askHidden('Senha (mínimo 12 caracteres): '));
if (password.length < 12) {
  console.error('A senha precisa ter pelo menos 12 caracteres.');
  process.exit(1);
}

const db = await getDb();
const hash = await bcrypt.hash(password, 12);
const rows = await db.query<{ id: number }>(
  `INSERT INTO admin_users (email, password_hash, role) VALUES ($1, $2, $3)
   ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, role = EXCLUDED.role, is_active = TRUE
   RETURNING id`,
  [email.toLowerCase(), hash, role],
);
await audit(db, null, 'criar_usuario_cli', 'admin_user', rows[0].id, { papel: role });
console.log(`Usuário ${email} (${role}) pronto.`);
await db.close();
