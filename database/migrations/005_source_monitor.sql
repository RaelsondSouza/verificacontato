-- Verificação diária das fontes oficiais.
-- Um robô relê as páginas oficiais já cadastradas como fonte e compara os telefones publicados
-- com a base. Ele NUNCA altera a base sozinho: cria sugestões que um administrador aprova ou rejeita.

-- Histórico de cada leitura de página (uma linha por fonte por execução). Guardado por 90 dias.
CREATE TABLE IF NOT EXISTS source_checks (
  id              BIGSERIAL PRIMARY KEY,
  institution_id  INT NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  source_url      TEXT NOT NULL,
  status          TEXT NOT NULL CHECK (status IN ('ok','bloqueado','erro','ilegivel')),
  http_status     INT,
  phones_found    JSONB NOT NULL DEFAULT '[]'::jsonb,   -- dígitos encontrados na página, em ordem
  new_count       INT NOT NULL DEFAULT 0,
  missing_count   INT NOT NULL DEFAULT 0,
  ai_used         BOOLEAN NOT NULL DEFAULT FALSE,
  message         TEXT,
  run_type        TEXT NOT NULL DEFAULT 'agendada' CHECK (run_type IN ('agendada','manual')),
  checked_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_source_checks_url ON source_checks (source_url, checked_at DESC);
CREATE INDEX IF NOT EXISTS idx_source_checks_time ON source_checks (checked_at DESC);

-- Sugestões geradas pela verificação: número novo na fonte, ou número cadastrado que sumiu da fonte.
CREATE TABLE IF NOT EXISTS phone_suggestions (
  id                 SERIAL PRIMARY KEY,
  institution_id     INT NOT NULL REFERENCES institutions(id) ON DELETE CASCADE,
  phone_number       TEXT NOT NULL CHECK (phone_number ~ '^[0-9]{8,11}$'),
  kind               TEXT NOT NULL CHECK (kind IN ('novo','sumiu')),
  contact_type       TEXT,
  description        TEXT,
  source_url         TEXT NOT NULL CHECK (source_url ~ '^https://'),
  official_phone_id  INT REFERENCES official_phones(id) ON DELETE SET NULL,  -- para 'sumiu'
  ai_used            BOOLEAN NOT NULL DEFAULT FALSE,
  status             TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente','aprovada','rejeitada')),
  reviewed_by        INT REFERENCES admin_users(id) ON DELETE SET NULL,
  review_note        TEXT,
  reviewed_at        TIMESTAMPTZ,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Uma só sugestão pendente por número/tipo/fonte (a verificação diária não repete a mesma sugestão).
CREATE UNIQUE INDEX IF NOT EXISTS uq_phone_suggestions_pending
  ON phone_suggestions (institution_id, phone_number, kind, source_url) WHERE status = 'pendente';
CREATE INDEX IF NOT EXISTS idx_phone_suggestions_status ON phone_suggestions (status, created_at DESC);
