# Testes — VerificaContato

Registro dos testes efetivamente executados. Nada aqui é estimado: cada item
indica como foi executado e o resultado observado.

Última execução: 10/12/2026.

## 1. Testes automatizados (`npm test`)

Vitest 5, banco PGlite em memória (PostgreSQL embutido), sem rede.

| Arquivo | O que cobre | Resultado |
|---|---|---|
| `tests/backend/phone.test.ts` | Normalização (+55, código de operadora, zero à esquerda), celulares, fixos, 0800/0300/4004/3003, DDD inválido, números incompletos, máscara de digitação e máscara pública; validade de **todos** os números da base oficial | Passou |
| `tests/backend/api.test.ts` | Saúde da API e cabeçalhos de segurança; consulta (estados A, B, C e D), confirmação dupla divergente, número incompleto, instituição divergente, número consultado não armazenado; rate limit; envio de denúncias, duplicidade por origem/dia, campo armadilha anti-robô, validação de categoria e data; lista pública (2+ origens ou analisado, mascarada); rotas admin exigem login (401), login errado auditado, cookie httpOnly/SameSite=Strict; CSRF (cabeçalho e origem), CORS restritivo; moderação (relato rejeitado deixa de contar), alerta analisado; cadastro de telefone oficial exige fonte https do domínio da instituição; assistente com IA simulada (remove números não oficiais, cache) e sem IA (fallback); redação de CPF/cartão/e-mail/links/senhas; extração literal de telefones | Passou |
| `tests/frontend/ui.test.tsx` | Renderização e acessibilidade (axe-core, regras WCAG A/AA) da página inicial, resultados, denúncia, proteção e assistente; mensagens de erro da confirmação dupla | Passou |

Resultado: **3 arquivos, 81 testes, 81 aprovados**.

Observação: a regra de contraste do axe é desativada no jsdom (não calcula
cores). O contraste foi verificado à parte (seção 3).

## 2. Verificações de build

- `npm run typecheck` (tsc estrito): sem erros.
- `npm run build` (Vite): concluído; JS principal ~323 kB (~102 kB gzip), painel
  administrativo em bloco separado carregado sob demanda.

## 3. Contraste (WCAG 2.2 AA) — cores da logo, temas escuro e claro

Paleta derivada da logo oficial (marinho `#172D47`, cinza-azulado `#374B62`, verde-água `#21B79A`). Script que
calcula a razão de contraste de todos os pares texto/fundo dos dois temas, incluindo as faixas de situação
verde/amarela/vermelha. Todos passam AA:

- tema escuro: menor contraste de texto 4,63:1; botão principal (texto escuro sobre `#21B79A`) 7,19:1; borda dos
  campos 4,25:1; foco amarelo 10,89:1;
- tema claro: menor contraste de texto 4,61:1; borda dos campos 4,76:1; foco marinho 13,97:1.

O fundo animado (manchas de luz e grade fraca) fica atrás do conteúdo, não muda o contraste dos cartões e é
desligado quando o sistema pede "reduzir movimento".

Controle de tamanho do texto (A− / A+, 5 níveis, padrão 16px), botão de tema e menu do celular (abre pelo botão,
fecha com Esc e devolve o foco) têm testes automatizados próprios.

## 4. Testes manuais na aplicação local (navegador)

Servidor local (`npm start`, PGlite), navegador real:

- Consulta de número oficial (Caixa) com outra instituição selecionada:
  resultado A + aviso de que o número não aparece na lista da instituição
  escolhida + aviso permanente de spoofing.
- Formulário de denúncia: erros claros para confirmação divergente e categoria
  ausente; foco no primeiro erro; envio completo gerou protocolo.
- Assistente sem chave Gemini: resposta de orientação sem IA e aviso de que a
  IA não está ativada.
- Painel admin: login com credencial criada por variável de ambiente; painel
  de indicadores; aviso "Gemini não configurada".
- Tela de celular (375×812): layout legível, menu móvel, botões grandes.
- Navegação por teclado: link "Pular para o conteúdo", foco visível.

## 5. Testes no site publicado (https://verificacontato.vercel.app)

Executados em 10/12/2026 após o deploy na Vercel (região gru1) com banco Neon:

- `GET /api/health` → `{"ok":true,"banco":true,"ia":"configurada"}` (migrations aplicadas no Neon).
- Página inicial carrega; consulta de 0800 729 0722 pela interface → resultado A (Banco do Brasil, SAC, fonte e
  data). Consulta de 4004-0001 pela API → Banco do Brasil.
- Rota de página inexistente → página "Página não encontrada"; acesso direto a `/protecao` e `/ajuda` → 200 (página carregada).
- Segurança: POST sem cabeçalho anti-CSRF → 403; `/api/admin/stats` sem login → 401; cabeçalhos CSP, HSTS e
  X-Frame-Options presentes.
- Assistente com **Gemini real** (pela API e pela interface): respostas em linguagem simples, sem pedir dados, com
  orientação de interromper o contato. Ajustes feitos a partir do teste: linguagem neutra em gênero, sem presumir
  que a pessoa já passou dados, cache vinculado à versão do prompt.
- Denúncia de teste pela interface (número fictício, descrição marcada como TESTE) → protocolo VC-000001. Consulta
  do número → resultado C (1 relato aguardando análise, sem expor a descrição). Lista pública da comunidade continua
  vazia (relato de uma só origem, não analisado), como previsto.
- Login no painel administrativo com as credenciais definidas na Vercel → acesso confirmado pelo responsável.
- Console do navegador sem erros.

## 6. O que NÃO foi testado

- Fluxo de contestação, papéis administrativos (moderador/admin) e rotina de
  limpeza (`/api/cron/cleanup`): implementados, sem teste automatizado próprio.
- Leitores de tela reais (NVDA, TalkBack, VoiceOver): só a verificação
  automatizada de rótulos e papéis ARIA.

## Verificação diária das fontes (15/12/2026)

- **Automáticos:** `tests/backend/sourceMonitor.test.ts` (7 testes: robots.txt, leitura de atributos sem pegar códigos
  internos/URLs, sugestões "novo" e "sumiu", IA não consegue acrescentar números, intervalo mínimo de 20 h, aprovação só por
  administrador, número aprovado aparece na consulta, "sumiu" rejeitado não volta, auditoria) e 2 testes da tela do painel em
  `tests/frontend/ui.test.tsx`.
- **Execução real (local, contra os sites):** 5 de 8 páginas lidas (BB, CAIXA ×2, Inter, Nubank); Itaú, Santander e
  Bradesco responderam 403 (bloqueio a robôs). Nenhum falso "sumiu" após tratar atributos de componentes (BB). Sugestões
  reais geradas: 1 Inter (3003 4070) e 6 CAIXA (2 de atendimento no exterior e 4 de empresas de cobrança listadas pela CAIXA).
