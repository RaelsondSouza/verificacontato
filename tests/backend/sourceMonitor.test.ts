import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import type { Express } from 'express';
import { setDbForTests, type Db } from '../../backend/src/db/index';
import { createApp } from '../../backend/src/app';
import { setGeneratorForTests } from '../../backend/src/services/gemini';
import {
  htmlAttributeText,
  htmlToText,
  phonesInText,
  robotsAllows,
  robotsRulesFor,
  runSourceCheck,
  setFetchForTests,
} from '../../backend/src/services/sourceMonitor';

let db: Db;
let app: Express;
const H = { 'X-Requested-With': 'VerificaContato' };
let ip = 0;
const fresh = () => ({ ...H, 'X-Forwarded-For': `10.9.0.${++ip}` });

const SOURCE = 'https://banco-teste.example/atendimento/telefones';
const BLOCKED_BY_ROBOTS = 'https://robots-teste.example/privado/telefones';
let instId = 0;
let fetched: string[] = [];

/** Página do banco fictício: lista 4004-1111 (já cadastrado) e 0800 555 2222 (novo); 0800 555 3333 sumiu. */
const PAGE = `<!doctype html><html><head><title>Atendimento</title>
<meta property="og:image" content="https://cdn.example/120597/1720035256-thumb.png">
<script>window.__x = { tel: "0800 999 0000" }</script></head><body>
<h1>Central de atendimento</h1>
<p>Capitais e regiões metropolitanas: <strong>4004-1111</strong></p>
<div data-id="e474837" data-description="Novo canal: SAC 0800 555 2222, 24 horas."></div>
</body></html>`;

function mockFetch(url: string, init: RequestInit): Promise<Response> {
  fetched.push(url);
  const cookie = new Headers(init.headers).get('cookie') ?? '';
  if (url === 'https://banco-teste.example/robots.txt') return Promise.resolve(new Response('User-agent: *\nDisallow: /admin/\n'));
  if (url === 'https://robots-teste.example/robots.txt') return Promise.resolve(new Response('User-agent: *\nDisallow: /privado/\n'));
  if (url === SOURCE) {
    // Como a Caixa: grava um cookie e redireciona para a mesma página.
    if (!cookie.includes('security=true')) {
      return Promise.resolve(new Response(null, { status: 302, headers: { location: SOURCE, 'set-cookie': 'security=true; path=/' } }));
    }
    return Promise.resolve(new Response(PAGE, { headers: { 'content-type': 'text/html; charset=utf-8' } }));
  }
  if (url.endsWith('/robots.txt')) return Promise.resolve(new Response('', { status: 404 }));
  // Todas as outras fontes (as reais, do cadastro inicial) respondem como sites que bloqueiam robôs.
  return Promise.resolve(new Response('Forbidden', { status: 403 }));
}

beforeAll(async () => {
  db = await setDbForTests();
  app = createApp();
  const hash = await bcrypt.hash('senha-de-teste-forte-123', 4);
  await db.query("INSERT INTO admin_users (email, password_hash, role) VALUES ('admin@teste.local', $1, 'admin')", [hash]);
  await db.query("INSERT INTO admin_users (email, password_hash, role) VALUES ('mod@teste.local', $1, 'moderator')", [hash]);
  instId = (
    await db.query("INSERT INTO institutions (name, slug, category, website) VALUES ('Banco Teste', 'banco-teste', 'banco', 'https://banco-teste.example') RETURNING id")
  )[0].id;
  const robotsInst = (
    await db.query("INSERT INTO institutions (name, slug, category, website) VALUES ('Banco Robots', 'banco-robots', 'banco', 'https://robots-teste.example') RETURNING id")
  )[0].id;
  const ins = `INSERT INTO official_phones (institution_id, phone_number, contact_type, source_url, source_checked_at, validated_by)
               VALUES ($1, $2, $3, $4, '2026-01-01', 'teste')`;
  await db.query(ins, [instId, '40041111', 'Capitais', SOURCE]);
  await db.query(ins, [instId, '08005553333', 'SAC antigo', SOURCE]);
  await db.query(ins, [robotsInst, '40047777', 'Capitais', BLOCKED_BY_ROBOTS]);
  setFetchForTests(mockFetch);
});

afterAll(async () => {
  setFetchForTests(null);
  setGeneratorForTests(null);
  await db.close();
});

beforeEach(async () => {
  await db.query('DELETE FROM rate_limits');
  fetched = [];
});

describe('leitura de páginas (sem IA)', () => {
  it('robots.txt: usa o grupo "*", a regra mais longa vence e allow vence empate', () => {
    const rules = robotsRulesFor('User-agent: OutroBot\nDisallow: /\n\nUser-agent: *\nDisallow: /privado/\nAllow: /privado/publico\n');
    expect(robotsAllows(rules, '/atendimento')).toBe(true);
    expect(robotsAllows(rules, '/privado/telefones')).toBe(false);
    expect(robotsAllows(rules, '/privado/publico/x')).toBe(true);
    expect(robotsAllows(robotsRulesFor('User-agent: *\nDisallow: /*.pdf$\n'), '/a/b.pdf')).toBe(false);
  });

  it('lê atributos com frases, mas ignora códigos internos e endereços de imagens', () => {
    const attrs = htmlAttributeText(PAGE);
    expect(attrs).toContain('0800 555 2222');
    expect(attrs).not.toContain('e474837');
    expect(attrs).not.toContain('1720035256');
    const visible = htmlToText(PAGE);
    expect(visible).not.toContain('0800 999 0000'); // conteúdo de script não entra no texto visível
    expect(phonesInText(visible + '\n' + attrs)).toEqual(['08005552222', '40041111']);
  });
});

describe('verificação das fontes', () => {
  it('cria sugestões de número novo e de número que sumiu, sem alterar a base', async () => {
    let aiPrompt = '';
    setGeneratorForTests(async (args) => {
      aiPrompt = args.messages[0].text;
      // A IA tenta acrescentar um número que não está na lista: deve ser ignorado.
      return JSON.stringify({
        telefones: [
          { digitos: '08005552222', tipo_contato: 'SAC', descricao: '24 horas' },
          { digitos: '08001231234', tipo_contato: 'Inventado', descricao: '' },
        ],
      });
    });
    const before = (await db.query('SELECT count(*)::int AS n FROM official_phones'))[0].n;
    const summary = await runSourceCheck('manual');
    setGeneratorForTests(null);

    expect(summary.executada).toBe(true);
    const teste = summary.fontes.find((f) => f.fonte === SOURCE)!;
    expect(teste).toMatchObject({ status: 'ok', encontrados: 2, novos: 1, sumiram: 1 });
    expect(summary.fontes.find((f) => f.fonte === BLOCKED_BY_ROBOTS)?.status).toBe('bloqueado');
    expect(fetched).not.toContain(BLOCKED_BY_ROBOTS); // respeitou o robots.txt: nem abriu a página
    expect(summary.fontes.filter((f) => f.fonte.includes('caixa.gov.br')).every((f) => f.status === 'bloqueado')).toBe(true);
    expect(aiPrompt).toContain('08005552222');

    const sugg = await db.query('SELECT kind, phone_number, contact_type, description, ai_used FROM phone_suggestions WHERE institution_id = $1 ORDER BY kind', [instId]);
    expect(sugg).toEqual([
      { kind: 'novo', phone_number: '08005552222', contact_type: 'SAC', description: '24 horas', ai_used: true },
      { kind: 'sumiu', phone_number: '08005553333', contact_type: null, description: null, ai_used: false },
    ]);
    expect((await db.query("SELECT count(*)::int AS n FROM phone_suggestions WHERE phone_number = '08001231234'"))[0].n).toBe(0);
    // A base não mudou de tamanho; o número que continua na página teve a data de verificação renovada.
    expect((await db.query('SELECT count(*)::int AS n FROM official_phones'))[0].n).toBe(before);
    const kept = (await db.query("SELECT to_char(source_checked_at, 'YYYY-MM-DD') AS d FROM official_phones WHERE phone_number = '40041111'"))[0];
    expect(kept.d).not.toBe('2026-01-01');

    // Rodar de novo não duplica sugestões pendentes.
    await runSourceCheck('manual');
    expect((await db.query("SELECT count(*)::int AS n FROM phone_suggestions WHERE status = 'pendente' AND institution_id = $1", [instId]))[0].n).toBe(2);
  });

  it('a execução agendada roda no máximo uma vez a cada 20 horas', async () => {
    const first = await runSourceCheck('agendada');
    expect(first.executada).toBe(true);
    const second = await runSourceCheck('agendada');
    expect(second.executada).toBe(false);
  });

  it('painel: moderador não aprova; administrador aprova o novo, rejeita o "sumiu" e tudo vai para o histórico', async () => {
    const mod = request.agent(app);
    await mod.post('/api/admin/login').set(fresh()).send({ email: 'mod@teste.local', senha: 'senha-de-teste-forte-123' }).expect(200);
    const list = await mod.get('/api/admin/phone-suggestions').expect(200);
    const novo = list.body.find((s: any) => s.digitos === '08005552222');
    const sumiu = list.body.find((s: any) => s.digitos === '08005553333');
    expect(novo).toMatchObject({ tipo: 'novo', tipoContato: 'SAC', instituicao: 'Banco Teste' });
    expect(sumiu).toMatchObject({ tipo: 'sumiu', tipoContato: 'SAC antigo' });
    await mod.post(`/api/admin/phone-suggestions/${novo.id}/approve`).set(H).send({}).expect(403);

    const a = request.agent(app);
    await a.post('/api/admin/login').set(fresh()).send({ email: 'admin@teste.local', senha: 'senha-de-teste-forte-123' }).expect(200);
    await a.post(`/api/admin/phone-suggestions/${novo.id}/approve`).set(H).send({ tipoContato: 'SAC' }).expect(200);
    await a.post(`/api/admin/phone-suggestions/${novo.id}/approve`).set(H).send({}).expect(404); // já revisada
    await a.post(`/api/admin/phone-suggestions/${sumiu.id}/reject`).set(H).send({ justificativa: 'x' }).expect(400);
    await a.post(`/api/admin/phone-suggestions/${sumiu.id}/reject`).set(H).send({ justificativa: 'Número continua no aplicativo' }).expect(200);

    // O número aprovado passa a aparecer como oficial na consulta pública.
    const lookup = await request(app).post('/api/lookup').set(fresh()).send({ telefone: '0800 555 2222', confirmacao: '0800 555 2222' }).expect(200);
    expect(lookup.body.oficial[0]).toMatchObject({ instituicao: 'Banco Teste', tipoContato: 'SAC', fonte: SOURCE });
    // O "sumiu" rejeitado continua oficial e não volta a ser sugerido na próxima verificação.
    const old = await request(app).post('/api/lookup').set(fresh()).send({ telefone: '0800 555 3333', confirmacao: '0800 555 3333' }).expect(200);
    expect(old.body.oficial).toHaveLength(1);
    await runSourceCheck('manual');
    expect((await db.query("SELECT count(*)::int AS n FROM phone_suggestions WHERE status = 'pendente' AND institution_id = $1", [instId]))[0].n).toBe(0);

    const logs = await db.query("SELECT action FROM audit_logs WHERE action IN ('aprovar_sugestao_telefone','rejeitar_sugestao_telefone','verificacao_fontes')");
    expect(new Set(logs.map((l: any) => l.action))).toEqual(new Set(['aprovar_sugestao_telefone', 'rejeitar_sugestao_telefone', 'verificacao_fontes']));

    const checks = await a.get('/api/admin/source-checks').expect(200);
    expect(checks.body.fontes.find((f: any) => f.fonte === SOURCE)).toMatchObject({ status: 'ok', encontrados: 2 });
    const stats = await a.get('/api/admin/stats').expect(200);
    expect(stats.body.sugestoes_pendentes).toBe(0);
  });

  it('aprovar "sumiu" tira o número das consultas', async () => {
    await db.query("UPDATE official_phones SET source_url = $1 WHERE phone_number = '40047777'", [SOURCE]);
    await db.query("INSERT INTO phone_suggestions (institution_id, phone_number, kind, source_url, official_phone_id) SELECT institution_id, phone_number, 'sumiu', $1, id FROM official_phones WHERE phone_number = '40047777'", [SOURCE]);
    const id = (await db.query("SELECT id FROM phone_suggestions WHERE phone_number = '40047777' AND status = 'pendente'"))[0].id;
    const a = request.agent(app);
    await a.post('/api/admin/login').set(fresh()).send({ email: 'admin@teste.local', senha: 'senha-de-teste-forte-123' }).expect(200);
    await a.post(`/api/admin/phone-suggestions/${id}/approve`).set(H).send({}).expect(200);
    const res = await request(app).post('/api/lookup').set(fresh()).send({ telefone: '4004-7777', confirmacao: '4004-7777' }).expect(200);
    expect(res.body.oficial).toHaveLength(0);
  });

  it('rota agendada responde e não exige login (protegida por limite e intervalo de 20h)', async () => {
    const res = await request(app).get('/api/cron/sources').set(fresh());
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });
});
