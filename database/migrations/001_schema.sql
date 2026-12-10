-- VerificaContato — esquema inicial (PostgreSQL)
-- Telefones são sempre armazenados normalizados: somente dígitos, sem +55.

CREATE TABLE IF NOT EXISTS institutions (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL UNIQUE,
  slug        TEXT NOT NULL UNIQUE,
  category    TEXT NOT NULL CHECK (category IN ('banco','governo','operadora','servicos','outro')),
  website     TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admin_users (
  id             SERIAL PRIMARY KEY,
  email          TEXT NOT NULL UNIQUE,
  password_hash  TEXT NOT NULL,
  role           TEXT NOT NULL DEFAULT 'moderator' CHECK (role IN ('admin','moderator')),
  is_active      BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at  TIMESTAMPTZ,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS official_phones (
  id                   SERIAL PRIMARY KEY,
  institution_id       INT NOT NULL REFERENCES institutions(id) ON DELETE RESTRICT,
  phone_number         TEXT NOT NULL CHECK (phone_number ~ '^[0-9]{8,11}$'),
  contact_type         TEXT NOT NULL,
  description          TEXT,
  source_url           TEXT NOT NULL CHECK (source_url ~ '^https://'),
  source_checked_at    DATE NOT NULL,
  last_verified_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  verification_status  TEXT NOT NULL DEFAULT 'verificado'
                       CHECK (verification_status IN ('verificado','pendente','desatualizado','removido')),
  validated_by         TEXT NOT NULL,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (institution_id, phone_number, contact_type)
);
CREATE INDEX IF NOT EXISTS idx_official_phones_number ON official_phones (phone_number);

CREATE TABLE IF NOT EXISTS reports (
  id                 SERIAL PRIMARY KEY,
  phone_number       TEXT NOT NULL CHECK (phone_number ~ '^[0-9]{8,11}$'),
  category           TEXT NOT NULL CHECK (category IN ('falso_funcionario_banco','solicitacao_senha','solicitacao_codigo',
                       'falso_atendimento','pix_transferencia','falso_suporte_tecnico','golpe_compras','falsa_central','outros')),
  description        TEXT CHECK (char_length(description) <= 600),
  contact_channel    TEXT NOT NULL CHECK (contact_channel IN ('ligacao','whatsapp','sms','outro')),
  incident_date      DATE,
  moderation_status  TEXT NOT NULL DEFAULT 'recebida'
                     CHECK (moderation_status IN ('recebida','em_analise','analisada','rejeitada','arquivada')),
  is_hidden          BOOLEAN NOT NULL DEFAULT FALSE,
  spam_score         INT NOT NULL DEFAULT 0,
  ip_hash            TEXT,            -- HMAC do IP, apagado após 30 dias (antiabuso)
  ai_analysis        JSONB,           -- sugestão da IA, nunca decisão final
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_reports_phone ON reports (phone_number);
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports (moderation_status);
CREATE INDEX IF NOT EXISTS idx_reports_created ON reports (created_at DESC);

CREATE TABLE IF NOT EXISTS report_analysis (
  id               SERIAL PRIMARY KEY,
  report_id        INT NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  analysis_status  TEXT NOT NULL,
  moderator_id     INT REFERENCES admin_users(id) ON DELETE SET NULL,
  justification    TEXT NOT NULL,
  analyzed_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_report_analysis_report ON report_analysis (report_id);

-- Alertas analisados por moderador (Resultado D)
CREATE TABLE IF NOT EXISTS phone_alerts (
  id                  SERIAL PRIMARY KEY,
  phone_number        TEXT NOT NULL CHECK (phone_number ~ '^[0-9]{8,11}$'),
  nature              TEXT NOT NULL,
  justification       TEXT NOT NULL,
  information_source  TEXT NOT NULL,
  status              TEXT NOT NULL DEFAULT 'ativo' CHECK (status IN ('ativo','encerrado')),
  moderator_id        INT REFERENCES admin_users(id) ON DELETE SET NULL,
  analyzed_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_phone_alerts_number ON phone_alerts (phone_number);

-- Pedidos de correção / contestação
CREATE TABLE IF NOT EXISTS contestations (
  id             SERIAL PRIMARY KEY,
  phone_number   TEXT NOT NULL CHECK (phone_number ~ '^[0-9]{8,11}$'),
  message        TEXT NOT NULL CHECK (char_length(message) <= 1500),
  contact_email  TEXT,
  status         TEXT NOT NULL DEFAULT 'recebida' CHECK (status IN ('recebida','em_analise','procedente','improcedente')),
  resolution     TEXT,
  resolved_by    INT REFERENCES admin_users(id) ON DELETE SET NULL,
  resolved_at    TIMESTAMPTZ,
  ip_hash        TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id           BIGSERIAL PRIMARY KEY,
  admin_id     INT REFERENCES admin_users(id) ON DELETE SET NULL,
  action       TEXT NOT NULL,
  entity_type  TEXT NOT NULL,
  entity_id    TEXT,
  details      JSONB,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs (created_at DESC);

-- Infraestrutura: limite de requisições, cache e cota da IA
CREATE TABLE IF NOT EXISTS rate_limits (
  key           TEXT PRIMARY KEY,
  window_start  TIMESTAMPTZ NOT NULL,
  count         INT NOT NULL
);

CREATE TABLE IF NOT EXISTS ai_cache (
  key         TEXT PRIMARY KEY,
  response    TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at  TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS ai_usage (
  day    DATE PRIMARY KEY,
  calls  INT NOT NULL DEFAULT 0
);
