import { getDb } from '../db/index.js';
import { runSourceCheck } from '../services/sourceMonitor.js';

// Roda a verificação das fontes oficiais uma vez, no banco configurado (útil para testes locais).
// Cria apenas sugestões; nada é publicado sem aprovação no painel.
const summary = await runSourceCheck('manual');
for (const f of summary.fontes) {
  console.log(`${f.status.padEnd(9)} ${f.instituicao.padEnd(26)} encontrados=${String(f.encontrados).padStart(3)} novos=${f.novos} sumiram=${f.sumiram}  ${f.fonte}${f.mensagem ? `\n          ${f.mensagem}` : ''}`);
}
console.log(`Sugestões criadas: ${summary.sugestoesCriadas}`);
const pend = await (await getDb()).query(
  `SELECT i.name, ps.kind, ps.phone_number, ps.contact_type, ps.ai_used FROM phone_suggestions ps
     JOIN institutions i ON i.id = ps.institution_id WHERE ps.status = 'pendente' ORDER BY i.name, ps.kind`,
);
for (const p of pend as any[]) console.log(`  pendente: ${p.name} — ${p.kind} ${p.phone_number} ${p.contact_type ?? ''}${p.ai_used ? ' (IA)' : ''}`);
await (await getDb()).close();
