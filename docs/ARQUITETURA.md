# Arquitetura

## Visão geral

O VerificaContato é um **monólito modular**: um repositório, um frontend (React) e um backend (Express) que compartilham
as regras de telefone (`shared/`). Essa escolha mantém o MVP simples de entender, testar e hospedar gratuitamente, sem
impedir que módulos sejam extraídos no futuro.

```
frontend (React/Vite) ──fetch /api──► backend (Express)
                                         ├── routes/public.ts   consulta, denúncias, comunidade, assistente, contestação
                                         ├── routes/admin.ts    painel (sessão obrigatória)
                                         ├── services/          lookup, gemini, assistant, audit
                                         ├── middleware/        auth + CSRF, rate limit
                                         └── db/                Postgres (pg) ou PGlite + migrações
```

## Decisões principais

| Decisão | Motivo |
| --- | --- |
| Express rodando como **função serverless** na Vercel (`api/index.ts`) | Mesmo código local e em produção; plano gratuito; sem servidor para manter. |
| **PostgreSQL** (Neon) | Relacional, índices, `JSONB`, transações; plano gratuito permanente. |
| **PGlite** em desenvolvimento/testes | Postgres real em WebAssembly: testes rodam sem instalar banco e com o mesmo SQL de produção. |
| Migrações SQL aplicadas na inicialização com `pg_advisory_xact_lock` | Ambiente serverless sem etapa de "release"; o lock evita aplicações duplicadas. |
| Rate limiting e cota de IA **no banco** | Instâncias serverless não compartilham memória. |
| Consulta **não persistida** | Privacidade (LGPD): o número pesquisado não é registrado. |
| IA apenas no backend | A chave nunca chega ao navegador; permite cache, limites e filtros de saída. |

## Fluxo da consulta

1. Frontend valida os dois campos (`shared/phone.ts`) e envia `POST /api/lookup`.
2. Backend valida novamente (Zod + mesma regra), normaliza e busca em paralelo:
   telefones oficiais verificados, agregados de relatos visíveis, categorias, canais, frequência mensal, alertas ativos e,
   se informada, a lista oficial da instituição escolhida.
3. Frontend apresenta os estados **D → C → A/B**, o aviso de instituição divergente e o aviso permanente de spoofing.

## Modelo de dados

- `institutions` 1—N `official_phones` (fonte, data de consulta, status, responsável).
- `reports` 1—N `report_analysis` (decisões com justificativa e moderador).
- `phone_alerts` (resultado D), `contestations`, `audit_logs`.
- Infraestrutura: `rate_limits`, `ai_cache`, `ai_usage`, `schema_migrations`.

## Preparação para o futuro

- Novas fontes: tabela `official_phones` já tem status (`pendente`, `desatualizado`, `removido`), data e responsável; um
  coletor automático pode inserir registros como `pendente` para revisão humana.
- Aplicativos móveis/extensão: a API REST é independente do frontend.
- Números curtos (ex.: 135) exigem apenas nova regra em `shared/phone.ts` e ajuste do `CHECK` da tabela.
