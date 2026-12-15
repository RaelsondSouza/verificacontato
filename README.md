# VerificaContato

> **Antes de confiar, verifique. Sua segurança começa com um número.**

Plataforma gratuita de prevenção contra golpes telefônicos. Qualquer pessoa pode consultar se um número de telefone está
publicado como **contato oficial** de uma instituição (bancos, órgãos públicos etc.) e se existem **relatos da comunidade**
ou **alertas analisados** associados a ele. O foco é acessibilidade: o site foi pensado para que pessoas idosas e com
pouca familiaridade com tecnologia consigam usá-lo sozinhas.

**Visual:** logo oficial e cores dela (marinho e verde-água), tema escuro inspirado no nuxt.com com fundo animado discreto, fonte Montserrat (hospedada no próprio site) botões A−/A+ para diminuir ou aumentar o texto e botão para alternar entre tema escuro e claro.

**Site publicado:** <https://verificacontato.vercel.app> (Vercel + Neon PostgreSQL, região São Paulo).

## Sumário

- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Estrutura de diretórios](#estrutura-de-diretórios)
- [Instalação e execução local](#instalação-e-execução-local)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Gemini API](#gemini-api)
- [Banco de dados](#banco-de-dados)
- [Testes](#testes)
- [Publicação (deploy)](#publicação-deploy)
- [Segurança e LGPD](#segurança-e-lgpd)
- [Limitações conhecidas](#limitações-conhecidas)
- [Roadmap](#roadmap)
- [Como contribuir](#como-contribuir)

## Funcionalidades

| Módulo | O que faz |
| --- | --- |
| **Consulta de telefone** | Dois campos (número + confirmação) com máscara brasileira; aceita celular, fixo com DDD, 0800/0300 e números 3003/4004; normaliza `+55`, código de operadora e zero de longa distância; bloqueia números diferentes, incompletos ou com DDD inexistente. Seleção opcional da instituição. |
| **Resultados A/B/C/D** | **A** – encontrado em fonte oficial (com instituição, tipo, link da fonte e data de verificação); **B** – não confirmado; **C** – relatos da comunidade (quantidade, categorias, canais, período, situação da análise), nunca apresentados como fato; **D** – alerta analisado por moderador (natureza, justificativa, origem, data, situação). Aviso permanente sobre *spoofing*. |
| **Fontes oficiais** | 169 telefones de 7 bancos conferidos manualmente nas páginas oficiais em 10/12/2026, cada um com URL da fonte, data e responsável. Inclui os 125 números que a CAIXA declara usar para ligar para clientes. |
| **Denúncias colaborativas** | Sem cadastro e sem dados pessoais. Categorias e canais padronizados, data aproximada e descrição opcional (dados como CPF, e-mail, cartão e links são removidos automaticamente). Protocolo de envio. |
| **Antiabuso** | Limite por origem (hash de IP), um relato por número/origem/dia, campo-armadilha para robôs, pontuação de spam, lista pública só com relatos de 2+ origens ou analisados. |
| **Moderação** | Estados *Recebida, Em análise, Analisada, Rejeitada, Arquivada*; justificativa obrigatória; ocultar/editar conteúdo; histórico de decisões; alertas analisados; contestações. |
| **Números reportados** | Lista pública com número parcialmente mascarado, quantidade, categorias, período e status de moderação. |
| **Ajuda VerificaContato** | Assistente com Google Gemini, linguagem simples, regras de segurança no *prompt*, remoção de dados pessoais antes do envio, bloqueio de números não oficiais na resposta, cache, limites e **respostas padrão sem IA** quando a API não está disponível. |
| **Como se proteger** | Página com os golpes mais comuns, exemplos fictícios e a seção de emergência "Recebi uma ligação suspeita. O que devo fazer?". |
| **Verificação diária das fontes** | Todo dia (~6h, horário de Brasília) um robô relê as páginas oficiais cadastradas, respeitando `robots.txt` e bloqueios dos sites, e cria **sugestões** de número novo ou de número que sumiu da página. A IA só dá nome ao tipo de contato; **nada é publicado sem aprovação** no painel (tela "Verificação diária"). Números que continuam na página têm a data de verificação renovada. |
| **Painel administrativo** | Login (bcrypt + sessão em cookie `HttpOnly`/`SameSite=Strict`), indicadores, filtros de denúncias, análise individual, sugestão por IA, alertas, cadastro de instituições e telefones (com regra de domínio da fonte), assistente de fontes com IA, contestações e histórico (auditoria). |
| **Acessibilidade** | Fonte Atkinson Hyperlegible em 20 px, botão "Texto maior", alvos ≥ 56 px, contraste AA, foco visível, link "Pular para o conteúdo", rótulos e `aria-*`, mensagens de erro em texto, foco no primeiro erro, `prefers-reduced-motion`. |

## Tecnologias

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS 4, React Router, Lucide Icons.
- **Backend:** Node.js, TypeScript, Express 5, Zod (validação), Helmet, bcryptjs, JSON Web Token.
- **Banco:** PostgreSQL (produção: [Neon](https://neon.com), plano gratuito). Em desenvolvimento/testes: PGlite (Postgres em WebAssembly, sem instalar nada).
- **IA:** Google Gemini API via SDK oficial `@google/genai` (modelo configurável; padrão `gemini-3.5-flash-lite`).
- **Testes:** Vitest, Supertest, Testing Library, axe-core.
- **Hospedagem:** Vercel (frontend estático + API como função serverless) + Neon Postgres. CI com GitHub Actions.

## Arquitetura

```
Navegador ──► Vercel CDN (frontend React estático, cabeçalhos de segurança)
          └─► /api/*  ──► Função serverless (Express)  ──► PostgreSQL (Neon)
                                   │
                                   └──► Google Gemini API (somente pelo backend)
```

- **Monólito modular** (um único repositório e um único backend). Não há microsserviços: o MVP não precisa deles.
- O mesmo `createApp()` do Express roda localmente (`backend/src/server.ts`) e na Vercel (`api/index.ts`).
- As **migrações SQL** (`database/migrations`) são aplicadas automaticamente na primeira requisição, com *advisory lock* para evitar concorrência entre instâncias.
- **Rate limiting e cotas ficam no banco**, porque memória não é compartilhada entre instâncias serverless.
- Regras de telefone (`shared/phone.ts`) são **compartilhadas** entre frontend e backend.

Mais detalhes em [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md).

### Por que Vercel + Neon?

Foram avaliados Vercel, Render, Supabase e GitHub Pages (dez/2026):

| Opção | Avaliação |
| --- | --- |
| **Vercel Hobby** | Gratuito, sem cartão; serve o React pela CDN e o Express como função serverless (até 300 s, 2 GB); variáveis de ambiente e deploy contínuo a partir do GitHub; *cron* diário. Restrito a uso não comercial – adequado a um projeto social gratuito. **Escolhido.** |
| **Neon Free** | Postgres gerenciado, sem cartão, plano permanente com 0,5–1 GB por projeto e suspensão automática quando ocioso (retoma sozinho). Integração nativa com a Vercel. **Escolhido.** |
| Render Free | Serviço web "dorme" após inatividade (≈ 1 min para acordar) – ruim para idosos; Postgres gratuito expira. |
| Supabase Free | Bom Postgres, mas projetos inativos são pausados após uma semana e precisam ser reativados manualmente. Compatível como alternativa (basta trocar `DATABASE_URL`). |
| GitHub Pages | Só arquivos estáticos – não roda o backend. |

## Estrutura de diretórios

```
verificacontato/
├── api/index.ts                 # entrada da função serverless (Vercel)
├── backend/src/
│   ├── app.ts                   # Express: segurança, CORS, rotas, inicialização
│   ├── config.ts                # variáveis de ambiente
│   ├── db/index.ts              # Postgres/PGlite + migrações
│   ├── lib/                     # erros HTTP, hash de IP, remoção de dados sensíveis
│   ├── middleware/              # autenticação, CSRF, rate limiting
│   ├── routes/public.ts         # consulta, denúncias, comunidade, assistente, contestação
│   ├── routes/admin.ts          # painel administrativo
│   ├── services/                # consulta, Gemini, assistente, auditoria
│   └── scripts/                 # migrate e create-admin
├── database/migrations/         # 001 esquema, 002 instituições, 003 telefones oficiais
├── docs/                        # arquitetura, segurança/LGPD, fontes, deploy
├── frontend/                    # React (Vite root)
│   ├── public/                  # favicon/logotipo, robots.txt
│   └── src/{components,pages,lib}
├── shared/                      # regras de telefone e constantes (front + back)
├── tests/{backend,frontend}     # testes automatizados
├── .github/workflows/ci.yml
├── vercel.json
└── .env.example
```

## Instalação e execução local

Requisitos: **Node.js 20+** (testado com 22 e 24). Não é preciso instalar banco de dados.

```bash
git clone https://github.com/<usuario>/verificacontato.git
cd verificacontato
npm install
cp .env.example .env          # opcional em desenvolvimento
npm run build                 # gera o frontend em dist/
npm start                     # http://localhost:3001 (API + site)
```

Para desenvolver com recarga automática: `npm run dev` (site em http://localhost:5173, API em 3001).

Sem `DATABASE_URL`, o sistema usa **PGlite**. Para manter os dados entre reinícios, defina `PGLITE_DIR=.pglite` no `.env`.

Primeiro administrador local: defina `ADMIN_BOOTSTRAP_EMAIL` e `ADMIN_BOOTSTRAP_PASSWORD` (12+ caracteres) no `.env`
ou rode `npm run admin:create -- voce@exemplo.com admin` (a senha é pedida de forma oculta).
Acesse `/admin`.

## Variáveis de ambiente

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `DATABASE_URL` | Produção | String de conexão PostgreSQL (Neon/Supabase). |
| `SESSION_SECRET` | Não | 32+ caracteres aleatórios para assinar sessões. Se ausente, é gerado na primeira execução e guardado no banco (`app_settings`). |
| `GEMINI_API_KEY` | Não | Chave da Gemini API. Sem ela, o assistente usa orientações padrão. |
| `GEMINI_MODEL` | Não | Modelo Gemini (padrão `gemini-3.5-flash-lite`). |
| `AI_DAILY_LIMIT` | Não | Limite global de chamadas à IA por dia (padrão 300). |
| `ADMIN_BOOTSTRAP_EMAIL` / `ADMIN_BOOTSTRAP_PASSWORD` | Primeiro acesso | Cria o 1º administrador se não houver nenhum. Remova depois. |
| `CRON_SECRET` | Recomendado | Protege `/api/cron/cleanup` (limpeza diária LGPD) e `/api/cron/sources` (verificação das fontes). Sem ele, as rotas são limitadas a 2 chamadas/hora e a verificação agendada roda no máximo uma vez a cada 20 h. |
| `IP_HASH_SALT` | Não | Sal do HMAC de IP (derivado de `SESSION_SECRET` se vazio). |
| `ALLOWED_ORIGINS` | Não | Origens externas autorizadas (CORS). Normalmente vazio. |

Nunca versione o arquivo `.env`. O CI falha se encontrar `.env` ou credenciais no repositório.

## Gemini API

1. Crie uma chave em <https://aistudio.google.com/apikey> (conta Google; o nível gratuito não exige cartão, mas os limites
   variam por modelo – confira em <https://ai.google.dev/gemini-api/docs/rate-limits>).
2. Configure `GEMINI_API_KEY` (e, se quiser, `GEMINI_MODEL`) no ambiente do backend.
3. Verifique em `/api/health` → `"ia": "configurada"`.

Onde a IA é usada:
- **Ajuda VerificaContato** (orientação ao público);
- **Análise de denúncias** no painel (categoria sugerida, spam, dados pessoais, padrões semelhantes) – só sugere;
- **Assistente de fontes** no painel: organiza números de um texto copiado de página oficial. O servidor **descarta**
  qualquer número que não esteja literalmente no texto e nada é salvo sem confirmação humana.
- **Verificação diária das fontes** (`/api/cron/sources`, Vercel Cron às 09:23 UTC): a extração dos números é feita sem IA;
  a IA só sugere o tipo de contato dos números novos a partir de trechos da página, e só quando há número novo.

Limites da IA: não é autoridade de verificação, não informa números oficiais (respostas têm números fora da base
verificada substituídos), não transforma denúncias em prova. Economia: cache de 7 dias para perguntas iniciais,
limites por origem (6/min, 60/dia), cota diária global, *timeout* de 20 s e *fallback* sem IA.

## Banco de dados

Tabelas: `institutions`, `official_phones`, `reports`, `report_analysis`, `phone_alerts`, `contestations`, `admin_users`,
`audit_logs`, `rate_limits`, `ai_cache`, `ai_usage`, `app_settings`, `schema_migrations`. Ver [`database/migrations/001_schema.sql`](database/migrations/001_schema.sql).

- Telefones são armazenados **normalizados** (só dígitos).
- Consultas **não são armazenadas**.
- Para aplicar migrações manualmente: `npm run db:migrate`.

## Testes

```bash
npm test          # 81 testes: backend (API, segurança, moderação, IA simulada), regras de telefone e interface (axe-core)
npm run typecheck
npm run build
```

Detalhes e resultados em [`docs/TESTES.md`](docs/TESTES.md).

## Publicação (deploy)

Passo a passo completo em [`docs/DEPLOY.md`](docs/DEPLOY.md). Resumo:

1. Importar o repositório na Vercel (framework detectado: Vite).
2. Em *Storage*, criar um banco **Neon** (gratuito) e conectar ao projeto – a Vercel cria `DATABASE_URL`.
3. Definir `ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_BOOTSTRAP_PASSWORD` e (opcionais) `GEMINI_API_KEY`, `CRON_SECRET`, `SESSION_SECRET`.
4. *Deploy*. As migrações rodam na primeira requisição. Testar `/api/health`.

## Segurança e LGPD

Resumo (detalhes em [`docs/SEGURANCA_LGPD.md`](docs/SEGURANCA_LGPD.md)):

- Validação no frontend **e** no backend (Zod); SQL sempre parametrizado; React escapa conteúdo (sem `dangerouslySetInnerHTML`).
- Helmet + CSP restritiva (`default-src 'self'`), HSTS, `X-Frame-Options: DENY`, `Permissions-Policy`.
- CSRF: cookie `SameSite=Strict` + cabeçalho obrigatório `X-Requested-With` + verificação de `Origin`.
- CORS fechado por padrão. Rate limiting em todas as rotas sensíveis.
- Senhas com bcrypt (custo 12); sem credenciais padrão no código; auditoria de ações administrativas e de falhas de login.
- Minimização: sem cadastro, sem CPF, consultas não registradas, hash de IP apagado após 30 dias, remoção automática de
  dados pessoais em textos livres, descrições de denúncias nunca publicadas.
- Contestação e correção pela página `/contestar`.

## Limitações conhecidas

- **Spoofing:** um número pode ser falsificado. A presença na base oficial **não comprova** quem está ligando.
- A base oficial cobre, por enquanto, 7 bancos. Banco Central e INSS estão cadastrados sem telefones (o INSS usa a central
  de 3 dígitos *135*, que não é aceita pela validação atual).
- Bancos mudam números. A verificação diária confere sozinha as páginas que permitem leitura automática (Banco do Brasil,
  CAIXA, Inter e Nubank em 15/12/2026). **Itaú, Santander e Bradesco bloqueiam robôs** (HTTP 403) e o sistema não contorna
  bloqueios: essas fontes aparecem como "Bloqueada pelo site" e precisam ser reconferidas manualmente.
- O plano gratuito da Vercel é para uso não comercial; o Neon gratuito suspende o banco quando ocioso (primeira consulta
  após inatividade pode levar alguns segundos).
- O nível gratuito da Gemini tem limites que podem mudar; quando esgotados, o assistente usa respostas padrão.
- Não há confirmação por e-mail das denúncias (por escolha de privacidade), o que limita a detecção de abusos coordenados.

## Roadmap

Aplicativos Android/iOS, integração com canais oficiais das instituições, descoberta automática de novas páginas oficiais, histórico de consultas opcional, sistema de reputação, painel de estatísticas público,
extensão de navegador, compartilhamento de alertas, integração com iniciativas de prevenção, acessibilidade por voz e
suporte a números curtos de utilidade pública (ex.: 135).

## Como contribuir

1. Abra uma *issue* descrevendo o problema ou a sugestão.
2. Faça um *fork*, crie um branch e rode `npm test` antes de abrir o *pull request*.
3. **Telefones oficiais:** envie sempre a URL da página oficial onde o número aparece e a data da consulta. Números sem
   comprovação não são aceitos; resultados de buscadores não bastam.
4. Mantenha a linguagem simples e a acessibilidade (WCAG 2.2 AA).

Licença: [MIT](LICENSE).
