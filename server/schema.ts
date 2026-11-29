/**
 * Runtime copy of server/schema.sql.
 *
 * The API creates its own tables on first use so a brand-new D1 database works
 * without a manual migration step. Keep this in sync with server/schema.sql.
 */
const DDL = [
  `CREATE TABLE IF NOT EXISTS events (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    details TEXT,
    organizer_token TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'drawn', 'closed')),
    created_at INTEGER NOT NULL,
    drawn_at INTEGER,
    closed_at INTEGER
  )`,
  `CREATE TABLE IF NOT EXISTS participants (
    id TEXT PRIMARY KEY,
    event_id TEXT NOT NULL,
    name TEXT NOT NULL,
    name_key TEXT NOT NULL,
    access_token TEXT,
    claimed_at INTEGER,
    created_at INTEGER NOT NULL,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS idx_participants_name
    ON participants (event_id, name_key)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS idx_participants_token
    ON participants (access_token)`,
  `CREATE TABLE IF NOT EXISTS exclusions (
    event_id TEXT NOT NULL,
    giver_id TEXT NOT NULL,
    receiver_id TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    PRIMARY KEY (event_id, giver_id, receiver_id),
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS assignments (
    event_id TEXT NOT NULL,
    giver_id TEXT NOT NULL,
    receiver_id TEXT NOT NULL,
    PRIMARY KEY (event_id, giver_id),
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS idx_assignments_receiver
    ON assignments (event_id, receiver_id)`
];

const pending = new WeakMap<object, Promise<void>>();

/** Creates any missing tables once per database instance. */
export function ensureSchema(db: D1Database | undefined): Promise<void> {
  if (!db) return Promise.reject(new Error('The D1 binding "DB" is not configured.'));

  let ready = pending.get(db);
  if (!ready) {
    ready = db
      .batch(DDL.map((statement) => db.prepare(statement)))
      // Older databases predate the optional details line; this is a no-op on new ones.
      .then(() => db.prepare('ALTER TABLE events ADD COLUMN details TEXT').run().catch(() => undefined))
      .then(() => undefined);
    ready.catch(() => pending.delete(db));
    pending.set(db, ready);
  }
  return ready;
}
