import { DatabaseSync } from 'node:sqlite';

const IN_MEMORY_DATABASE_PATH = ':memory:';

// Append-only: each entry runs once per database file, tracked by SQLite's user_version.
// Never edit an entry that has shipped; add a new one instead.
const MIGRATIONS: readonly string[] = [
  `CREATE TABLE items (
     id         INTEGER PRIMARY KEY AUTOINCREMENT,
     chat_id    TEXT    NOT NULL,
     name       TEXT    NOT NULL,
     created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
   );
   CREATE INDEX items_chat_id ON items (chat_id, id);`,
];

export const SCHEMA_VERSION = MIGRATIONS.length;

const readSchemaVersion = (database: DatabaseSync): number =>
  (database.prepare('PRAGMA user_version').get() as { user_version: number }).user_version;

// Allowed try/catch (style guide adaptation §1.3): a failed migration must not leave a half-built table.
const runMigration = (database: DatabaseSync, migrationSql: string, resultingVersion: number): void => {
  database.exec('BEGIN');
  try {
    database.exec(migrationSql);
    database.exec(`PRAGMA user_version = ${resultingVersion}`);
    database.exec('COMMIT');
  } catch (error) {
    database.exec('ROLLBACK');
    throw error;
  }
};

const applyPendingMigrations = (database: DatabaseSync): void => {
  MIGRATIONS.slice(readSchemaVersion(database)).forEach((migrationSql, index, pending) =>
    runMigration(database, migrationSql, SCHEMA_VERSION - pending.length + index + 1),
  );
};

export const openDatabase = (databasePath: string): DatabaseSync => {
  const database = new DatabaseSync(databasePath);
  database.exec('PRAGMA foreign_keys = ON;');
  if (databasePath !== IN_MEMORY_DATABASE_PATH) {
    // WAL: a write interrupted by a power cut on the Pi can't corrupt the file, and readers don't block writers.
    database.exec('PRAGMA journal_mode = WAL;');
  }
  applyPendingMigrations(database);
  return database;
};
