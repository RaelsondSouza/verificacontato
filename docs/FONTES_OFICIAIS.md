# Fontes oficiais

Regras:

1. Só entra na base o número **visto na página oficial da própria instituição** (ou em página oficial de governo).
2. Cada registro guarda **URL**, **data da consulta**, **tipo de contato (como escrito na página)** e **responsável**.
3. Resultados de buscadores, sites de terceiros ou respostas de IA **não** são evidência.
4. Ao reconferir, use "Reconferido hoje" no painel; se o número sumiu da página, marque como `desatualizado` ou `removido`.

## Conferência inicial — 10/12/2026

| Instituição | Página oficial consultada | Registros |
| --- | --- | --- |
| Banco do Brasil | https://www.bb.com.br/site/pra-voce/atendimento/central-de-relacionamento-bb/ | 8 |
| Caixa Econômica Federal | https://www.caixa.gov.br/atendimento/Paginas/default.aspx | 6 |
| Caixa — telefones que a CAIXA usa para contato | https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx | 128 |
| Bradesco | https://banco.bradesco/html/classic/atendimento/fale-conosco/centrais-de-atendimento.shtm | 6 |
| Itaú Unibanco | https://www.itau.com.br/atendimento-itau/para-voce/telefones | 8 |
| Santander | https://www.santander.com.br/ajuda/telefones | 6 |
| Nubank | https://nubank.com.br/ajuda-e-seguranca | 3 |
| Banco Inter | https://www.inter.co/canais-de-atendimento/ | 4 |

Todos os registros estão em [`database/migrations/003_seed_official_phones.sql`](../database/migrations/003_seed_official_phones.sql).

Observações registradas nas próprias páginas:
- **Banco do Brasil:** informa que usa 4004-0001, BB Informa, WhatsApp (11) 4024-0001 e SMS 40500 para contatos sobre transações suspeitas.
- **CAIXA:** publica a lista de números usados por suas centralizadoras de cobrança ("não admitem ligação de volta") e a empresa terceirizada credenciada.
- **Nubank:** informa 0800 591 2117 como "Chamadas do Nubank".

Pendentes: Banco Central e INSS (a Central 135 é um número curto, ainda não suportado pela validação).
