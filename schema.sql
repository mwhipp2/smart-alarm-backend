CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE devices (
  id           UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  push_token   TEXT        NOT NULL UNIQUE,
  timezone     TEXT        NOT NULL DEFAULT 'America/New_York',
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE rules (
  id                  UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id           UUID         NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  name                TEXT         NOT NULL,
  ticker              TEXT         NOT NULL,
  condition           TEXT         NOT NULL CHECK (condition IN ('up', 'down')),
  threshold           DECIMAL(6,2) NOT NULL CHECK (threshold > 0),
  alarm_time          TIME         NOT NULL,
  default_alarm_time  TIME,
  active              BOOLEAN      NOT NULL DEFAULT true,
  created_at          TIMESTAMPTZ  DEFAULT NOW(),
  updated_at          TIMESTAMPTZ  DEFAULT NOW()
);

CREATE INDEX idx_rules_device_id ON rules(device_id);
CREATE INDEX idx_rules_active    ON rules(active);
