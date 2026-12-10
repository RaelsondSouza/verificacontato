# Publicação (Vercel + Neon)

Custo: R$ 0 (planos gratuitos, sem cartão de crédito). Limites conferidos em dez/2026:

- **Vercel Hobby:** uso pessoal/não comercial; funções com até 300 s e 2 GB; logs por 1 hora; cron diário.
- **Neon Free:** plano permanente; banco suspenso quando ocioso e retomado automaticamente; limite de armazenamento e de
  horas de computação por projeto.
- **Gemini API (nível gratuito):** limites por modelo, sujeitos a mudança — <https://ai.google.dev/gemini-api/docs/rate-limits>.

## Passo a passo

1. **Vercel:** em <https://vercel.com/new>, importe o repositório `verificacontato` do GitHub.
   - *Framework*: Vite (detectado). *Build*: `npm run build`. *Output*: `dist` (já definidos em `vercel.json`).
2. **Banco:** no projeto da Vercel → *Storage* → *Create Database* → **Neon** (Free) → conectar ao projeto.
   A Vercel cria a variável `DATABASE_URL` automaticamente.
3. **Variáveis** (*Settings → Environment Variables*, ambiente *Production*):
   - `SESSION_SECRET` (opcional) — se ausente, é gerado e guardado no banco na primeira execução.
   - `CRON_SECRET` (recomendado) — valor aleatório que protege a rotina de limpeza.
   - `ADMIN_BOOTSTRAP_EMAIL` e `ADMIN_BOOTSTRAP_PASSWORD` (12+ caracteres) — remova após o primeiro login.
   - `GEMINI_API_KEY` (opcional) e `GEMINI_MODEL` (opcional).
4. **Deploy** (*Deployments → Redeploy* após definir as variáveis).
5. **Verificação:**
   - `GET /api/health` → `{"ok":true,"banco":true,...}`;
   - consulta de um número oficial (ex.: `4004-0001`) e de um número inexistente;
   - envio de denúncia de teste e moderação no `/admin`;
   - pergunta na Ajuda VerificaContato.

## Via linha de comando (alternativa)

```bash
npx vercel login
npx vercel link
npx vercel env add SESSION_SECRET production
npx vercel deploy --prod
```

## Integração contínua

O workflow `.github/workflows/ci.yml` roda typecheck, testes, build e verificação de segredos a cada *push* e *pull
request*. Com o projeto conectado ao GitHub, a Vercel publica automaticamente cada *push* no branch `main`.
