-- D1 schema for Namedraw. Apply with:
--   npx wrangler d1 execute DB --remote --file=server/schema.sql
-- (use --local for local development)

CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  details TEXT,
  organizer_token TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'drawn', 'closed')),
  created_at INTEGER NOT NULL,
  drawn_at INTEGER,
  closed_at INTEGER
);

CREATE TABLE IF NOT EXISTS participants (
  id TEXT PRIMARY KEY,
  event_id TEXT NOT NULL,
  name TEXT NOT NULL,
  name_key TEXT NOT NULL,
  access_token TEXT,
  claimed_at INTEGER,
  created_at INTEGER NOT NULL,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_participants_name
  ON participants (event_id, name_key);

CREATE UNIQUE INDEX IF NOT EXISTS idx_participants_token
  ON participants (access_token);

CREATE TABLE IF NOT EXISTS exclusions (
  event_id TEXT NOT NULL,
  giver_id TEXT NOT NULL,
  receiver_id TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (event_id, giver_id, receiver_id),
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS assignments (
  event_id TEXT NOT NULL,
  giver_id TEXT NOT NULL,
  receiver_id TEXT NOT NULL,
  PRIMARY KEY (event_id, giver_id),
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- A person can only be drawn once.
CREATE UNIQUE INDEX IF NOT EXISTS idx_assignments_receiver
  ON assignments (event_id, receiver_id);
