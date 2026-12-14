import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { openDatabase, SCHEMA_VERSION } from './database.ts';

const temporaryDirectories: string[] = [];

const createTemporaryDatabasePath = (): string => {
  const directory = mkdtempSync(join(tmpdir(), 'grocery-bot-'));
  temporaryDirectories.push(directory);
  return join(directory, 'test.sqlite');
};

afterEach(() => {
  temporaryDirectories.splice(0).forEach((directory) => rmSync(directory, { recursive: true, force: true }));
});

describe('openDatabase', () => {
  it('creates the items table', () => {
    const database = openDatabase(':memory:');
    const columns = database.prepare('PRAGMA table_info(items)').all().map((column) => (column as { name: string }).name);
    expect(columns).toEqual(['id', 'chat_id', 'name', 'created_at']);
  });

  it('records the schema version', () => {
    const database = openDatabase(':memory:');
    expect(database.prepare('PRAGMA user_version').get()).toEqual({ user_version: SCHEMA_VERSION });
  });

  it('can be opened again without re-running migrations or losing data', () => {
    const path = createTemporaryDatabasePath();
    const firstConnection = openDatabase(path);
    firstConnection.prepare('INSERT INTO items (chat_id, name) VALUES (?, ?)').run('chat', 'חלב');
    firstConnection.close();

    const secondConnection = openDatabase(path);
    expect(secondConnection.prepare('SELECT name FROM items').all().map((row) => ({ ...row }))).toEqual([{ name: 'חלב' }]);
    secondConnection.close();
  });

  it('uses write-ahead logging for files on disk', () => {
    const database = openDatabase(createTemporaryDatabasePath());
    expect(database.prepare('PRAGMA journal_mode').get()).toEqual({ journal_mode: 'wal' });
    database.close();
  });
});
