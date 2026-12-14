import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { openDatabase, SCHEMA_VERSION } from '../src/storage/db.ts';

const dirs: string[] = [];
function tempDbPath(): string {
  const dir = mkdtempSync(join(tmpdir(), 'grocery-bot-'));
  dirs.push(dir);
  return join(dir, 'test.sqlite');
}
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe('openDatabase', () => {
  it('creates the items table', () => {
    const db = openDatabase(':memory:');
    const columns = db.prepare('PRAGMA table_info(items)').all().map((c) => (c as { name: string }).name);
    expect(columns).toEqual(['id', 'chat_id', 'name', 'created_at']);
  });

  it('records the schema version', () => {
    const db = openDatabase(':memory:');
    expect(db.prepare('PRAGMA user_version').get()).toEqual({ user_version: SCHEMA_VERSION });
  });

  it('can be opened again without re-running migrations or losing data', () => {
    const path = tempDbPath();
    const first = openDatabase(path);
    first.prepare('INSERT INTO items (chat_id, name) VALUES (?, ?)').run('chat', 'חלב');
    first.close();

    const second = openDatabase(path);
    expect(second.prepare('SELECT name FROM items').all().map((r) => ({ ...r }))).toEqual([{ name: 'חלב' }]);
    second.close();
  });

  it('uses write-ahead logging for files on disk', () => {
    const db = openDatabase(tempDbPath());
    expect(db.prepare('PRAGMA journal_mode').get()).toEqual({ journal_mode: 'wal' });
    db.close();
  });
});
