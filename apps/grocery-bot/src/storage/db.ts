/**
 * Opens the bot's SQLite database and brings its tables up to date.
 *
 * Tables change over time through numbered migrations. SQLite's `user_version` setting remembers which ones
 * already ran, so each runs exactly once per database file. To change the tables, add a new entry at the end of
 * MIGRATIONS; never edit one that has already shipped.
 */
import { DatabaseSync } from 'node:sqlite';

const MIGRATIONS: readonly string[] = [
  // 1: the grocery list. One row per item; chat_id keeps different WhatsApp groups apart.
  `CREATE TABLE items (
     id         INTEGER PRIMARY KEY AUTOINCREMENT,
     chat_id    TEXT    NOT NULL,
     name       TEXT    NOT NULL,
     created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
   );
   CREATE INDEX items_chat_id ON items (chat_id, id);`,
];

/** Opens (or creates) the database at `path`. Use ':memory:' for a throwaway database in tests. */
export function openDatabase(path: string): DatabaseSync {
  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON;');
  if (path !== ':memory:') {
    // Write-ahead logging: safer if the Pi loses power mid-write, and readers don't block the writer.
    db.exec('PRAGMA journal_mode = WAL;');
  }
  migrate(db);
  return db;
}

function migrate(db: DatabaseSync): void {
  const row = db.prepare('PRAGMA user_version').get() as { user_version: number };
  for (let version = row.user_version; version < MIGRATIONS.length; version++) {
    db.exec('BEGIN');
    try {
      db.exec(MIGRATIONS[version]!);
      db.exec(`PRAGMA user_version = ${version + 1}`);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }
}

/** How many migrations exist, i.e. the version a fully migrated database reports. */
export const SCHEMA_VERSION = MIGRATIONS.length;
