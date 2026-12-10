import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import type { Express } from 'express';
import { setDbForTests, type Db } from '../../backend/src/db/index';
import { createApp } from '../../backend/src/app';
import { setGeneratorForTests } from '../../backend/src/services/gemini';
import { fallbackAnswer } from '../../backend/src/services/assistant';
import { redactSensitive } from '../../backend/src/lib/security';
import { extractLiteralPhones } from '../../backend/src/routes/admin';

let db: Db;
let app: Express;
const H = { 'X-Requested-With': 'VerificaContato' };
let ipCounter = 0;
/** Cada teste usa um IP diferente para não esbarrar no limite de requisições. */
const fresh = () => ({ ...H, 'X-Forwarded-For': `10.0.0.${++ipCounter}` });

beforeAll(async () => {
  db = await setDbForTests();
  app = createApp();
  const hash = await bcrypt.hash('senha-de-teste-forte-123', 4);
  await db.query("INSERT INTO admin_users (email, password_hash, role) VALUES ('admin@teste.local', $1, 'admin')", [hash]);
});

afterAll(async () => {
  setGeneratorForTests(null);
  await db.close();
});

beforeEach(async () => {
  // Os testes rodam todos do mesmo IP local: zera o controle de limites entre eles.
  await db.query('DELETE FROM rate_limits');
});

describe('saúde e segurança básica', () => {
  it('GET /api/health responde com banco ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.banco).toBe(true);
  });

  it('envia cabeçalhos de segurança (helmet)', async () => {
    const res = await request(app).get('/api/health');
    expect(res.headers['content-security-policy']).toContain("default-src 'self'");
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('bloqueia POST sem o cabeçalho anti-CSRF', async () => {
    const res = await request(app).post('/api/lookup').send({ telefone: '4020-0185', confirmacao: '4020-0185' });
    expect(res.status).toBe(403);
  });

  it('bloqueia POST vindo de outra origem', async () => {
    const res = await request(app)
      .post('/api/lookup')
      .set(H)
      .set('Origin', 'https://site-malicioso.example')
      .send({ telefone: '4020-0185', confirmacao: '4020-0185' });
    expect(res.status).toBe(403);
  });

  it('não envia cabeçalho CORS para origens desconhecidas', async () => {
    const res = await request(app).get('/api/health').set('Origin', 'https://site-malicioso.example');
    expect(res.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('rota desconhecida devolve 404 em JSON', async () => {
    const res = await request(app).get('/api/nao-existe');
    expect(res.status).toBe(404);
    expect(res.body.erro).toBeTruthy();
  });
});

describe('consulta de telefone', () => {
  it('encontra número oficial da base verificada (Resultado A)', async () => {
    const res = await request(app).post('/api/lookup').set(H).send({ telefone: '4020-0185', confirmacao: '40200185' });
    expect(res.status).toBe(200);
    expect(res.body.oficial).toHaveLength(1);
    expect(res.body.oficial[0].instituicao).toBe('Nubank');
    expect(res.body.oficial[0].fonte).toBe('https://nubank.com.br/ajuda-e-seguranca');
    expect(res.body.relatos.total).toBe(0);
  });

  it('número não encontrado (Resultado B)', async () => {
    const res = await request(app).post('/api/lookup').set(H).send({ telefone: '(11) 3333-4444', confirmacao: '1133334444' });
    expect(res.status).toBe(200);
    expect(res.body.oficial).toHaveLength(0);
    expect(res.body.relatos.total).toBe(0);
    expect(res.body.alertas).toHaveLength(0);
  });

  it('recusa quando os dois números são diferentes', async () => {
    const res = await request(app).post('/api/lookup').set(H).send({ telefone: '(11) 3333-4444', confirmacao: '(11) 3333-4445' });
    expect(res.status).toBe(400);
    expect(res.body.codigo).toBe('telefones_diferentes');
  });

  it('recusa número incompleto com mensagem clara', async () => {
    const res = await request(app).post('/api/lookup').set(H).send({ telefone: '98765-4321', confirmacao: '98765-4321' });
    expect(res.status).toBe(400);
    expect(res.body.erro).toMatch(/DDD/);
  });

  it('não armazena o número consultado', async () => {
    await request(app).post('/api/lookup').set(H).send({ telefone: '(21) 3456-7890', confirmacao: '(21) 3456-7890' });
    const tables = ['reports', 'contestations', 'phone_alerts', 'official_phones', 'audit_logs'];
    for (const t of tables) {
      const rows = await db.query(`SELECT 1 FROM ${t} WHERE ${t === 'audit_logs' ? "details::text LIKE '%2134567890%'" : "phone_number = '2134567890'"}`);
      expect(rows).toHaveLength(0);
    }
  });

  it('informa se o número pertence à instituição escolhida', async () => {
    const bb = (await db.query("SELECT id FROM institutions WHERE slug = 'banco-do-brasil'"))[0];
    const res = await request(app)
      .post('/api/lookup')
      .set(H)
      .send({ telefone: '4020-0185', confirmacao: '4020-0185', instituicaoId: bb.id });
    expect(res.body.instituicaoSelecionada.nome).toBe('Banco do Brasil');
    expect(res.body.instituicaoSelecionada.numeroPertenceAInstituicao).toBe(false);
  });

  it('aplica limite de requisições', async () => {
    let last = 200;
    for (let i = 0; i < 45; i++) {
      const res = await request(app).post('/api/lookup').set(H).send({ telefone: '4020-0185', confirmacao: '4020-0185' });
      last = res.status;
    }
    expect(last).toBe(429);
  });
});

describe('denúncias colaborativas', () => {
  const base = { telefone: '(31) 99999-1111', confirmacao: '31999991111', categoria: 'pix_transferencia', canal: 'whatsapp' };

  it('registra denúncia e devolve protocolo', async () => {
    const res = await request(app)
      .post('/api/reports')
      .set(fresh())
      .send({ ...base, descricao: 'Pediu Pix. Meu CPF é 123.456.789-09 e o email joao@exemplo.com', dataAproximada: '2026-12-01' });
    expect(res.status).toBe(201);
    expect(res.body.protocolo).toMatch(/^VC-\d{6}$/);
    const row = (await db.query("SELECT description FROM reports WHERE phone_number = '31999991111'"))[0];
    expect(row.description).not.toContain('123.456.789-09');
    expect(row.description).not.toContain('joao@exemplo.com');
  });

  it('impede relato duplicado do mesmo número pela mesma origem no mesmo dia', async () => {
    await db.query('DELETE FROM rate_limits');
    const headers = { ...H };
    const first = await request(app).post('/api/reports').set(headers).send({ ...base, telefone: '31988887777', confirmacao: '31988887777' });
    expect(first.status).toBe(201);
    const second = await request(app).post('/api/reports').set(headers).send({ ...base, telefone: '31988887777', confirmacao: '31988887777' });
    expect(second.status).toBe(429);
    expect(second.body.codigo).toBe('relato_duplicado');
  });

  it('descarta silenciosamente envios de robôs (campo armadilha)', async () => {
    const res = await request(app).post('/api/reports').set(H).send({ ...base, telefone: '31977776666', confirmacao: '31977776666', website: 'http://spam' });
    expect(res.status).toBe(201);
    const rows = await db.query("SELECT 1 FROM reports WHERE phone_number = '31977776666'");
    expect(rows).toHaveLength(0);
  });

  it('valida categoria e data', async () => {
    const r1 = await request(app).post('/api/reports').set(H).send({ ...base, categoria: 'inventada' });
    expect(r1.status).toBe(400);
    const r2 = await request(app).post('/api/reports').set(H).send({ ...base, dataAproximada: '2099-01-01' });
    expect(r2.status).toBe(400);
  });

  it('agrupa relatos na consulta (Resultado C) sem expor descrições', async () => {
    const res = await request(app).post('/api/lookup').set(H).send({ telefone: '31999991111', confirmacao: '31999991111' });
    expect(res.body.relatos.total).toBe(1);
    expect(res.body.relatos.aguardandoAnalise).toBe(1);
    expect(res.body.relatos.categorias[0].categoria).toBe('pix_transferencia');
    expect(JSON.stringify(res.body)).not.toContain('Pediu Pix');
  });

  it('lista pública só mostra números com 2+ origens ou analisados, mascarados', async () => {
    let list = await request(app).get('/api/community');
    expect(list.body.itens.find((i: any) => i.telefone.startsWith('(31) 9****-1111'))).toBeUndefined();
    // segundo relato, de outra origem (ip_hash diferente)
    await db.query(
      "INSERT INTO reports (phone_number, category, contact_channel, ip_hash) VALUES ('31999991111', 'falsa_central', 'ligacao', 'outra-origem')",
    );
    list = await request(app).get('/api/community');
    const item = list.body.itens.find((i: any) => i.telefone === '(31) 9****-1111');
    expect(item).toBeTruthy();
    expect(item.quantidade).toBe(2);
    expect(item.situacao).toBe('aguardando_analise');
    expect(JSON.stringify(list.body)).not.toContain('31999991111');
  });
});

describe('painel administrativo', () => {
  const agent = () => request.agent(app);

  it('rotas administrativas exigem login', async () => {
    for (const path of ['/api/admin/me', '/api/admin/reports', '/api/admin/stats', '/api/admin/audit-logs']) {
      const res = await request(app).get(path);
      expect(res.status).toBe(401);
    }
  });

  it('login com senha errada falha e é auditado', async () => {
    const res = await request(app).post('/api/admin/login').set(fresh()).send({ email: 'admin@teste.local', senha: 'errada' });
    expect(res.status).toBe(401);
    const logs = await db.query("SELECT 1 FROM audit_logs WHERE action = 'login_falhou'");
    expect(logs.length).toBeGreaterThan(0);
  });

  it('cookie de sessão é httpOnly e SameSite=Strict', async () => {
    const res = await request(app).post('/api/admin/login').set(fresh()).send({ email: 'admin@teste.local', senha: 'senha-de-teste-forte-123' });
    expect(res.status).toBe(200);
    const cookie = String(res.headers['set-cookie']);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Strict/i);
  });

  it('modera denúncia, registra justificativa e auditoria; alerta aparece na consulta (Resultado D)', async () => {
    const a = agent();
    await a.post('/api/admin/login').set(fresh()).send({ email: 'admin@teste.local', senha: 'senha-de-teste-forte-123' }).expect(200);

    const list = await a.get('/api/admin/reports?status=recebida').expect(200);
    const report = list.body.itens.find((r: any) => r.digitos === '31999991111');
    expect(report).toBeTruthy();

    const noJust = await a.post(`/api/admin/reports/${report.id}/moderate`).set(H).send({ status: 'analisada', justificativa: '' });
    expect(noJust.status).toBe(400);

    await a
      .post(`/api/admin/reports/${report.id}/moderate`)
      .set(H)
      .send({ status: 'analisada', justificativa: 'Relato consistente com outros recebidos.' })
      .expect(200);

    const detail = await a.get(`/api/admin/reports/${report.id}`).expect(200);
    expect(detail.body.status).toBe('analisada');
    expect(detail.body.historico[0].justificativa).toContain('consistente');

    await a
      .post('/api/admin/alerts')
      .set(H)
      .send({
        telefone: '31999991111',
        natureza: 'Número usado em golpe do falso Pix',
        justificativa: 'Vários relatos analisados com o mesmo padrão de abordagem.',
        origem: 'Relatos da comunidade analisados pela moderação',
      })
      .expect(201);

    const lookup = await request(app).post('/api/lookup').set(H).send({ telefone: '31999991111', confirmacao: '31999991111' });
    expect(lookup.body.alertas).toHaveLength(1);
    expect(lookup.body.relatos.analisados).toBe(1);

    const logs = await a.get('/api/admin/audit-logs').expect(200);
    const actions = logs.body.itens.map((l: any) => l.acao);
    expect(actions).toContain('moderar_denuncia');
    expect(actions).toContain('criar_alerta');
  });

  it('relato rejeitado deixa de contar na consulta pública', async () => {
    const a = agent();
    await a.post('/api/admin/login').set(fresh()).send({ email: 'admin@teste.local', senha: 'senha-de-teste-forte-123' }).expect(200);
    const r = (await db.query("SELECT id FROM reports WHERE phone_number = '31988887777'"))[0];
    await a.post(`/api/admin/reports/${r.id}/moderate`).set(H).send({ status: 'rejeitada', justificativa: 'Relato sem relação com golpe.' }).expect(200);
    const lookup = await request(app).post('/api/lookup').set(H).send({ telefone: '31988887777', confirmacao: '31988887777' });
    expect(lookup.body.relatos.total).toBe(0);
  });

  it('cadastra telefone oficial exigindo fonte https do domínio da instituição', async () => {
    const a = agent();
    await a.post('/api/admin/login').set(fresh()).send({ email: 'admin@teste.local', senha: 'senha-de-teste-forte-123' }).expect(200);
    const inst = (await db.query("SELECT id FROM institutions WHERE slug = 'inter'"))[0];
    const wrongDomain = await a.post('/api/admin/official-phones').set(H).send({
      instituicaoId: inst.id,
      telefone: '3003-4070',
      tipoContato: 'Capitais',
      fonte: 'https://site-qualquer.example/inter',
      dataConsultaFonte: '2026-12-10',
    });
    expect(wrongDomain.status).toBe(400);
    const okRes = await a.post('/api/admin/official-phones').set(H).send({
      instituicaoId: inst.id,
      telefone: '3003-4070',
      tipoContato: 'Capitais',
      fonte: 'https://inter.co/contato',
      dataConsultaFonte: '2026-12-10',
    });
    expect(okRes.status).toBe(201);
  });

  it('extração de fontes descarta números que não estão no texto (anti-alucinação)', async () => {
    setGeneratorForTests(async () =>
      JSON.stringify({
        telefones: [
          { telefone: '0800 123 4567', tipo_contato: 'SAC' },
          { telefone: '0800 999 0000', tipo_contato: 'Inventado' },
        ],
      }),
    );
    const a = agent();
    await a.post('/api/admin/login').set(fresh()).send({ email: 'admin@teste.local', senha: 'senha-de-teste-forte-123' }).expect(200);
    const inst = (await db.query("SELECT id FROM institutions WHERE slug = 'caixa'"))[0];
    const res = await a.post('/api/admin/official-phones/extract').set(H).send({
      instituicaoId: inst.id,
      fonte: 'https://www.caixa.gov.br/atendimento',
      textoDaPagina: 'Atendimento ao cliente. SAC: 0800 123 4567, todos os dias, 24 horas.',
    });
    expect(res.status).toBe(200);
    const digits = res.body.candidatos.map((c: any) => c.digitos);
    expect(digits).toContain('08001234567');
    expect(digits).not.toContain('08009990000');
    setGeneratorForTests(null);
  });
});

describe('assistente virtual', () => {
  it('funciona sem IA configurada (orientação padrão)', async () => {
    const res = await request(app)
      .post('/api/assistant')
      .set(fresh())
      .send({ mensagens: [{ role: 'user', content: 'Um funcionário pediu minha senha. Isso é normal?' }] });
    expect(res.status).toBe(200);
    expect(res.body.source).toBe('orientacao_padrao');
    expect(res.body.reply).toMatch(/senha/i);
  });

  it('usa a IA quando disponível, remove números não oficiais e usa cache', async () => {
    let calls = 0;
    setGeneratorForTests(async () => {
      calls++;
      return 'Desligue. Ligue para 0800 000 1111 ou para 4020-0185.';
    });
    const ask = () =>
      request(app)
        .post('/api/assistant')
        .set(fresh())
        .send({ mensagens: [{ role: 'user', content: 'Recebi uma ligação estranha do banco' }] });
    const r1 = await ask();
    expect(r1.body.source).toBe('ia');
    expect(r1.body.reply).not.toContain('0800 000 1111'); // não está na base oficial
    expect(r1.body.reply).toContain('4020-0185'); // está na base oficial
    const r2 = await ask();
    expect(r2.body.source).toBe('cache');
    expect(calls).toBe(1);
    setGeneratorForTests(null);
  });

  it('cai para orientação padrão se a IA falhar', async () => {
    setGeneratorForTests(async () => {
      throw new Error('falha simulada');
    });
    const res = await request(app)
      .post('/api/assistant')
      .set(fresh())
      .send({ mensagens: [{ role: 'user', content: 'Pediram um Pix para liberar minha conta' }] });
    // erro genérico do gerador vira fallback
    expect(res.status).toBe(200);
    expect(res.body.source).toBe('orientacao_padrao');
    setGeneratorForTests(null);
  });

  it('respostas padrão cobrem os temas principais', () => {
    expect(fallbackAnswer('me pediram o código do SMS')).toMatch(/código/);
    expect(fallbackAnswer('ganhei um prêmio')).toMatch(/prêmio/);
    expect(fallbackAnswer('como descubro o telefone oficial do meu banco')).toMatch(/verso do seu cartão/);
  });
});

describe('proteção de dados', () => {
  it('remove CPF, e-mail, cartão, links e senhas de textos livres', () => {
    const out = redactSensitive(
      'cpf 123.456.789-09 email a@b.com cartão 4111 1111 1111 1111 senha: abc123 link https://x.y/z',
    );
    expect(out).not.toMatch(/123\.456|a@b\.com|4111|abc123|https/);
  });

  it('extrai telefones literais de textos de páginas', () => {
    const found = extractLiteralPhones('Capitais 4004 0001. Demais localidades 0800 729 0001. SAC (61) 3333-4444');
    expect(found.length).toBe(3);
  });
});
