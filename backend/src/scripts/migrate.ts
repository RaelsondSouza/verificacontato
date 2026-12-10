import { getDb } from '../db/index.js';

// As migrações são aplicadas automaticamente por getDb(); este script permite aplicá-las manualmente.
const db = await getDb();
const rows = await db.query('SELECT version, applied_at FROM schema_migrations ORDER BY version');
console.log(`Banco: ${db.kind}. Migrações aplicadas:`);
for (const r of rows as any[]) console.log(` - ${r.version} (${new Date(r.applied_at).toISOString()})`);
await db.close();
