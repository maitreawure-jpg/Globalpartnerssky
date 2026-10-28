BEGIN;

-- Additive authentication tables. Existing profiles, cases, messages, and files
-- remain untouched so each legacy account keeps its current profile ID.
CREATE TABLE IF NOT EXISTS gp_auth_credentials (
  user_id text PRIMARY KEY REFERENCES gp_profiles(id),
  email text NOT NULL,
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS gp_auth_credentials_email_unique
  ON gp_auth_credentials (email);

CREATE TABLE IF NOT EXISTS gp_auth_sessions (
  id text PRIMARY KEY,
  user_id text NOT NULL REFERENCES gp_profiles(id),
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS gp_auth_sessions_user_idx
  ON gp_auth_sessions (user_id);

CREATE INDEX IF NOT EXISTS gp_auth_sessions_expiry_idx
  ON gp_auth_sessions (expires_at);

COMMIT;
