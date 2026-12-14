import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { openDatabase } from '../src/storage/db.ts';
import { addItems, clearItems, getItems, removeItems } from '../src/storage/itemStore.ts';

const CHAT = 'family@g.us';
const OTHER_CHAT = 'other@g.us';

let db: DatabaseSync;
beforeEach(() => {
  db = openDatabase(':memory:');
});

describe('item store', () => {
  describe('getItems', () => {
    it('returns an empty list for a new chat', () => {
      expect(getItems(db, CHAT)).toEqual([]);
    });
  });

  describe('addItems', () => {
    it('adds items that getItems then returns, oldest first', () => {
      addItems(db, CHAT, ['חלב', 'ביצים']);
      addItems(db, CHAT, ['לחם']);
      expect(getItems(db, CHAT)).toEqual(['חלב', 'ביצים', 'לחם']);
    });

    it('does nothing when given no items', () => {
      addItems(db, CHAT, []);
      expect(getItems(db, CHAT)).toEqual([]);
    });

    it('stores names exactly as given, including quotes and SQL-looking text', () => {
      const tricky = ["Ben & Jerry's", 'milk"; DROP TABLE items; --', '  spaced  ', 'emoji 🥛'];
      addItems(db, CHAT, tricky);
      expect(getItems(db, CHAT)).toEqual(tricky);
    });
  });

  describe('removeItems', () => {
    it('removes items with an exact name match and keeps the order of the rest', () => {
      addItems(db, CHAT, ['a', 'b', 'c', 'd']);
      removeItems(db, CHAT, ['b', 'd']);
      expect(getItems(db, CHAT)).toEqual(['a', 'c']);
    });

    it('ignores names that are not on the list', () => {
      addItems(db, CHAT, ['milk']);
      removeItems(db, CHAT, ['bread']);
      expect(getItems(db, CHAT)).toEqual(['milk']);
    });

    it('matches exactly: case differences are the domain logic\'s job, not the store\'s', () => {
      addItems(db, CHAT, ['Milk']);
      removeItems(db, CHAT, ['milk']);
      expect(getItems(db, CHAT)).toEqual(['Milk']);
    });

    it('does nothing when given no items', () => {
      addItems(db, CHAT, ['milk']);
      removeItems(db, CHAT, []);
      expect(getItems(db, CHAT)).toEqual(['milk']);
    });
  });

  describe('clearItems', () => {
    it('removes everything and returns how many items were removed', () => {
      addItems(db, CHAT, ['a', 'b', 'c']);
      expect(clearItems(db, CHAT)).toBe(3);
      expect(getItems(db, CHAT)).toEqual([]);
    });

    it('returns 0 for an empty list', () => {
      expect(clearItems(db, CHAT)).toBe(0);
    });
  });

  describe('chats are kept apart', () => {
    it('never mixes one chat\'s items with another\'s', () => {
      addItems(db, CHAT, ['milk']);
      addItems(db, OTHER_CHAT, ['milk', 'bread']);

      removeItems(db, CHAT, ['milk']);
      expect(getItems(db, CHAT)).toEqual([]);
      expect(getItems(db, OTHER_CHAT)).toEqual(['milk', 'bread']);

      expect(clearItems(db, OTHER_CHAT)).toBe(2);
      addItems(db, CHAT, ['eggs']);
      expect(getItems(db, CHAT)).toEqual(['eggs']);
    });
  });

  describe('the list survives a restart', () => {
    let dir: string;
    beforeEach(() => {
      dir = mkdtempSync(join(tmpdir(), 'grocery-bot-'));
    });
    afterEach(() => {
      rmSync(dir, { recursive: true, force: true });
    });

    it('keeps items after closing and reopening the database file', () => {
      const path = join(dir, 'grocery.sqlite');
      const first = openDatabase(path);
      addItems(first, CHAT, ['חלב', 'לחם']);
      first.close();

      const second = openDatabase(path);
      expect(getItems(second, CHAT)).toEqual(['חלב', 'לחם']);
      second.close();
    });
  });

  describe('all or nothing', () => {
    it('adds none of the items if one of them fails', () => {
      // A name that isn't text breaks the NOT NULL rule partway through the batch.
      const names = ['milk', null as unknown as string, 'eggs'];
      expect(() => addItems(db, CHAT, names)).toThrow();
      expect(getItems(db, CHAT)).toEqual([]);
    });
  });
});
