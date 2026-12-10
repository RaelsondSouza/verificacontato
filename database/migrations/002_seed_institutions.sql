-- Instituições iniciais. Apenas nome, categoria e site oficial.
-- Os telefones oficiais ficam em official_phones e exigem fonte verificada.
INSERT INTO institutions (name, slug, category, website) VALUES
  ('Banco do Brasil',          'banco-do-brasil',  'banco',   'https://www.bb.com.br'),
  ('Caixa Econômica Federal',  'caixa',            'banco',   'https://www.caixa.gov.br'),
  ('Bradesco',                 'bradesco',         'banco',   'https://banco.bradesco'),
  ('Itaú Unibanco',            'itau',             'banco',   'https://www.itau.com.br'),
  ('Santander',                'santander',        'banco',   'https://www.santander.com.br'),
  ('Nubank',                   'nubank',           'banco',   'https://nubank.com.br'),
  ('Banco Inter',              'inter',            'banco',   'https://inter.co'),
  ('Banco Central do Brasil',  'banco-central',    'governo', 'https://www.bcb.gov.br'),
  ('INSS',                     'inss',             'governo', 'https://www.gov.br/inss')
ON CONFLICT (slug) DO NOTHING;
