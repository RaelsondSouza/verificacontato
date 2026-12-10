-- Telefones oficiais conferidos manualmente nas páginas oficiais das instituições em 2026-12-10.
-- Cada número tem a URL da página onde foi visto. Números não comprovados NÃO entram nesta lista.
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '40040001', 'Central de Relacionamento BB — capitais e regiões metropolitanas', 'O BB informa que também usa este número para contatos sobre transações suspeitas', 'https://www.bb.com.br/site/pra-voce/atendimento/central-de-relacionamento-bb/', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'banco-do-brasil'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08007290001', 'Central de Relacionamento BB — demais localidades', NULL, 'https://www.bb.com.br/site/pra-voce/atendimento/central-de-relacionamento-bb/', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'banco-do-brasil'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08007290722', 'SAC', NULL, 'https://www.bb.com.br/site/pra-voce/atendimento/central-de-relacionamento-bb/', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'banco-do-brasil'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08007295678', 'Ouvidoria BB', NULL, 'https://www.bb.com.br/site/pra-voce/atendimento/central-de-relacionamento-bb/', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'banco-do-brasil'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '1140240001', 'WhatsApp BB para transações suspeitas e confirmação de compras com cartões', 'Canal informado pelo BB para contatos sobre transações suspeitas', 'https://www.bb.com.br/site/pra-voce/atendimento/central-de-relacionamento-bb/', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'banco-do-brasil'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '6140040001', 'WhatsApp BB', NULL, 'https://www.bb.com.br/site/pra-voce/atendimento/central-de-relacionamento-bb/', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'banco-do-brasil'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '40034117', 'Central de Consultoria em Uso Responsável do Crédito — capitais', 'Segunda a sexta (dias úteis), das 9h às 18h', 'https://www.bb.com.br/site/pra-voce/atendimento/central-de-relacionamento-bb/', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'banco-do-brasil'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08007294117', 'Central de Consultoria em Uso Responsável do Crédito — demais localidades', 'Segunda a sexta (dias úteis), das 9h às 18h', 'https://www.bb.com.br/site/pra-voce/atendimento/central-de-relacionamento-bb/', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'banco-do-brasil'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '40040104', 'Alô CAIXA — capitais e regiões metropolitanas', NULL, 'https://www.caixa.gov.br/atendimento/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08001040104', 'Alô CAIXA — demais regiões (também WhatsApp CAIXA)', NULL, 'https://www.caixa.gov.br/atendimento/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08007260207', 'Atendimento CAIXA Cidadão', 'PIS, benefícios sociais, FGTS e Cartão Social', 'https://www.caixa.gov.br/atendimento/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08007260101', 'SAC CAIXA', '24 horas, 7 dias por semana', 'https://www.caixa.gov.br/atendimento/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08007257474', 'Ouvidoria CAIXA', 'Dias úteis, das 9h às 18h', 'https://www.caixa.gov.br/atendimento/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08007210738', 'Canal de Denúncias CAIXA', NULL, 'https://www.caixa.gov.br/atendimento/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '2139061389', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '2139061390', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '2139061391', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '2139061392', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '2139061393', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '2139061394', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '2139061395', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '2139061396', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '2139061397', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '1134298384', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '3131239141', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '2733014045', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '1134298385', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '1134298386', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '1134298387', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '1134298388', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '1134298389', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '1134298390', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '1134298391', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '1134298392', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '3131239142', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '2733014046', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '5141310016', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '5141310017', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '5141310018', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '5141310019', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '6123280788', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '6532899117', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '6733290818', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '6236057194', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '5121396480', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '4830628587', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '4121055079', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '6733299345', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '6123280830', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '6532899595', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '6230013595', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '6423230218', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '6623230128', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '5121396479', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '4830628586', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '4121055078', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8121195898', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8121195899', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8121195900', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8121195901', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8121195902', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8121195903', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8121195904', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8121195905', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8121195906', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '6833023558', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '9633977007', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '9221256299', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '6933980562', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '9533980078', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '6332437029', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8232327134', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '7122245039', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8533051539', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '9832989325', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8331239177', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8633989181', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8431329365', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '7933239288', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8533051531', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8533051532', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8533051533', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8533051534', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8533051535', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8533051536', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '7122245710', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '7933239380', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8133236050', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8232320380', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8331239080', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8431329390', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8633989430', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '9832989110', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '6332430360', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '7723231110', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '7531791030', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '7331780530', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '1121800131', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '1221220775', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '1335236085', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '1437075010', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '1533010620', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '1635357090', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '1738880295', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '1833180723', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '1936117072', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '2130020705', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '3132330035', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '4130411475', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '4830628422', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '5131510045', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '6123282095', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '6230015345', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '6532899495', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '6733299409', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '9133971400', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '9233962605', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '9221256291', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '9221256292', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '9221256293', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '9221256294', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '9221256295', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '9221256296', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '9221256297', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '9221256298', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '9533980077', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '6933980561', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '6833021948', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '9133974083', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '9633977006', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '6332437028', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8232327129', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '7122245038', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8533051538', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '9832989322', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8331239176', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8633989179', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '8431329361', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '7933239287', 'Telefone usado pela CAIXA para entrar em contato (centralizadora de cobrança/negociação de dívidas)', 'Segundo a CAIXA, estes números não recebem ligação de volta', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08000258833', 'Empresa terceirizada de cobrança credenciada pela CAIXA (Roveri Associados)', 'Contato em nome da CAIXA sobre contratos em atraso', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '40200088', 'Empresa terceirizada de cobrança credenciada pela CAIXA (Roveri Associados)', 'Contato em nome da CAIXA sobre contratos em atraso', 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '11957717759', 'WhatsApp da empresa terceirizada de cobrança credenciada pela CAIXA (Roveri Associados)', NULL, 'https://www.caixa.gov.br/voce/negociacao/telefones/Paginas/default.aspx', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'caixa'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '40020022', 'Fone Fácil Bradesco — capitais e regiões metropolitanas', NULL, 'https://banco.bradesco/html/classic/atendimento/fale-conosco/centrais-de-atendimento.shtm', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'bradesco'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08005700022', 'Fone Fácil Bradesco — outras regiões', NULL, 'https://banco.bradesco/html/classic/atendimento/fale-conosco/centrais-de-atendimento.shtm', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'bradesco'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08007220099', 'Atendimento para pessoas com deficiência auditiva ou de fala', NULL, 'https://banco.bradesco/html/classic/atendimento/fale-conosco/centrais-de-atendimento.shtm', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'bradesco'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08007048383', 'SAC Alô Bradesco', NULL, 'https://banco.bradesco/html/classic/atendimento/fale-conosco/centrais-de-atendimento.shtm', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'bradesco'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08007279933', 'Ouvidoria Bradesco', 'Segunda a sexta, das 9h às 18h, exceto feriados', 'https://banco.bradesco/html/classic/atendimento/fale-conosco/centrais-de-atendimento.shtm', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'bradesco'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08007279988', 'SAC Cartões Elo, Visa e Mastercard', NULL, 'https://banco.bradesco/html/classic/atendimento/fale-conosco/centrais-de-atendimento.shtm', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'bradesco'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '40044828', 'Central de Atendimento Itaú — capitais e regiões metropolitanas (também WhatsApp com DDD 11)', 'Segunda a sábado, das 8h às 20h, exceto feriados nacionais', 'https://www.itau.com.br/atendimento-itau/para-voce/telefones', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'itau'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08009704828', 'Central de Atendimento Itaú — demais localidades', NULL, 'https://www.itau.com.br/atendimento-itau/para-voce/telefones', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'itau'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '1140044828', 'WhatsApp Itaú', NULL, 'https://www.itau.com.br/atendimento-itau/para-voce/telefones', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'itau'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08007280728', 'SAC Itaú', 'Todos os dias, 24h', 'https://www.itau.com.br/atendimento-itau/para-voce/telefones', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'itau'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08005700011', 'Ouvidoria Itaú', 'Segunda a sexta, das 8h às 19h, exceto feriados', 'https://www.itau.com.br/atendimento-itau/para-voce/telefones', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'itau'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08007221722', 'Atendimento para pessoas com deficiência auditiva ou de fala', 'Todos os dias, 24h', 'https://www.itau.com.br/atendimento-itau/para-voce/telefones', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'itau'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '40901685', 'Central de Atendimento Itaú Empresas — capitais e regiões metropolitanas', NULL, 'https://www.itau.com.br/atendimento-itau/para-voce/telefones', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'itau'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08007701685', 'Central de Atendimento Itaú Empresas — demais localidades', NULL, 'https://www.itau.com.br/atendimento-itau/para-voce/telefones', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'itau'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '40043535', 'Central de Atendimento Santander — capitais e regiões metropolitanas', NULL, 'https://www.santander.com.br/ajuda/telefones', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'santander'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08007023535', 'Central de Atendimento Santander — demais localidades', NULL, 'https://www.santander.com.br/ajuda/telefones', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'santander'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08007627777', 'SAC Santander', 'Todos os dias, 24h', 'https://www.santander.com.br/ajuda/telefones', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'santander'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08007260322', 'Ouvidoria Santander', 'Segunda a sexta, das 9h às 18h, exceto feriados', 'https://www.santander.com.br/ajuda/telefones', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'santander'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '40042125', 'Central de Atendimento Santander Empresas — capitais e regiões metropolitanas', NULL, 'https://www.santander.com.br/ajuda/telefones', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'santander'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08007262125', 'Central de Atendimento Santander Empresas — demais localidades', NULL, 'https://www.santander.com.br/ajuda/telefones', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'santander'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '40200185', 'Atendimento Nubank — capitais e regiões metropolitanas', NULL, 'https://nubank.com.br/ajuda-e-seguranca', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'nubank'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08005912117', 'Atendimento Nubank — demais localidades. Também informado como "Chamadas do Nubank"', 'Número informado pelo Nubank para as ligações que ele faz', 'https://nubank.com.br/ajuda-e-seguranca', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'nubank'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08008870463', 'Ouvidoria Nubank', 'Dias úteis, das 8h às 18h (horário de Brasília)', 'https://nubank.com.br/ajuda-e-seguranca', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'nubank'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '30034070', 'Central de Atendimento Inter — capitais e regiões metropolitanas', 'Todos os dias, 24h', 'https://www.inter.co/canais-de-atendimento/', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'inter'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08009400007', 'Central de Atendimento Inter — demais localidades', 'Todos os dias, 24h', 'https://www.inter.co/canais-de-atendimento/', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'inter'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08009409999', 'SAC Inter', 'Todos os dias, 24h', 'https://www.inter.co/canais-de-atendimento/', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'inter'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
INSERT INTO official_phones (institution_id, phone_number, contact_type, description, source_url, source_checked_at, validated_by)
SELECT id, '08009407772', 'Ouvidoria Inter', 'Segunda a sexta, das 9h às 18h', 'https://www.inter.co/canais-de-atendimento/', '2026-12-10', 'Equipe VerificaContato (conferência manual na página oficial)' FROM institutions WHERE slug = 'inter'
ON CONFLICT (institution_id, phone_number, contact_type) DO NOTHING;
