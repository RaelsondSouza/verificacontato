# Segurança da informação e LGPD

## Controles implementados

| Ameaça | Controle |
| --- | --- |
| SQL Injection | Todas as consultas usam parâmetros (`$1, $2…`); filtros dinâmicos só aceitam valores de listas fechadas. |
| XSS | React escapa conteúdo; nenhum `dangerouslySetInnerHTML`; CSP `script-src 'self'`; descrições de denúncias não são publicadas. |
| CSRF | Cookie de sessão `SameSite=Strict` + cabeçalho obrigatório `X-Requested-With: VerificaContato` + checagem de `Origin`. |
| Clickjacking | `frame-ancestors 'none'` e `X-Frame-Options: DENY`. |
| Força bruta no login | 5 tentativas / 15 min por origem; resposta com tempo equalizado (hash fictício); falhas auditadas. |
| Abuso de denúncias | 5 envios/hora por origem; 1 relato por número/origem/dia; campo-armadilha; pontuação de spam; lista pública exige 2+ origens ou análise. |
| Abuso da IA | 6 perguntas/min e 60/dia por origem; cota diária global; timeout; cache. |
| Vazamento de credenciais | Segredos só em variáveis de ambiente; `.env` no `.gitignore`; CI procura `.env` e padrões de chave/URL com senha. |
| Sessões | JWT assinado (HS256), 8 h, cookie `HttpOnly` + `Secure` (produção) + `SameSite=Strict` + `Path=/api`; usuário revalidado no banco a cada requisição. |
| Senhas | bcrypt custo 12; mínimo 12 caracteres; sem usuário/senha padrão no código. |
| Permissões | Perfis `admin` (fontes oficiais, instituições, usuários) e `moderator` (denúncias, alertas, contestações). |
| Logs | Erros registram apenas a mensagem técnica, nunca o corpo da requisição, telefone consultado ou conversa. |
| Banco | Na Neon, usar o usuário da aplicação (não o *owner*) quando possível; conexão TLS obrigatória. |

## Privacidade desde a concepção (LGPD)

- **Finalidade:** prevenção a golpes. **Necessidade:** nada de CPF, nome, endereço, cadastro de usuários.
- **Consultas:** não armazenadas.
- **Denúncias:** número denunciado, categoria, canal, data aproximada, descrição opcional *sanitizada*
  (CPF, CNPJ, e-mail, cartões, links, senhas e telefones citados são substituídos).
- **IP:** apenas HMAC com sal secreto, usado para limites; apagado após 30 dias por rotina diária (`/api/cron/cleanup`).
- **Assistente:** conversa não é armazenada; dados sensíveis reconhecidos são removidos antes do envio ao Google;
  apenas respostas a perguntas iniciais ficam em cache por 7 dias, sem identificação.
- **Direitos do titular:** contestação/correção em `/contestar`; decisões com justificativa e trilha de auditoria.
- **Publicação:** números de celular e fixo aparecem parcialmente mascarados na lista pública; relatos são rotulados
  como não verificados até análise; quantidade de relatos não é tratada como prova.

## Retenção

| Dado | Prazo |
| --- | --- |
| Hash de IP em denúncias/contestações | 30 dias |
| Controle de limites (`rate_limits`) | 2 dias |
| Cache da IA | 7 dias |
| Uso diário da IA | 90 dias |
| Denúncias | Enquanto úteis à prevenção; podem ser arquivadas/ocultadas pela moderação ou a pedido |
| Auditoria | Mantida para prestação de contas |

## Checklist de produção

- [ ] `SESSION_SECRET` forte (ou deixar a aplicação gerar e guardar no banco).
- [ ] `CRON_SECRET` definido (sem ele a limpeza é limitada a 2 execuções/hora).
- [ ] Remover `ADMIN_BOOTSTRAP_PASSWORD` após o primeiro login.
- [ ] Restringir a chave Gemini no Google AI Studio (limites/alertas de uso).
- [ ] Revisar periodicamente a base de telefones oficiais.
