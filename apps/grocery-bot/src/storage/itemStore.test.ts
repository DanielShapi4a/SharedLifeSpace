import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { openDatabase } from './database.ts';
import { addItems, clearItems, getItems, removeItems } from './itemStore.ts';

const CHAT = 'family@g.us';
const OTHER_CHAT = 'other@g.us';

let database: DatabaseSync;
beforeEach(() => {
  database = openDatabase(':memory:');
});

describe('item store', () => {
  describe('getItems', () => {
    it('returns an empty list for a new chat', () => {
      expect(getItems(database, CHAT)).toEqual([]);
    });
  });

  describe('addItems', () => {
    it('adds items that getItems then returns, oldest first', () => {
      addItems(database, CHAT, ['חלב', 'ביצים']);
      addItems(database, CHAT, ['לחם']);
      expect(getItems(database, CHAT)).toEqual(['חלב', 'ביצים', 'לחם']);
    });

    it('does nothing when given no items', () => {
      addItems(database, CHAT, []);
      expect(getItems(database, CHAT)).toEqual([]);
    });

    it('stores names exactly as given, including quotes and SQL-looking text', () => {
      const trickyItemNames = ["Ben & Jerry's", 'milk"; DROP TABLE items; --', '  spaced  ', 'emoji 🥛'];
      addItems(database, CHAT, trickyItemNames);
      expect(getItems(database, CHAT)).toEqual(trickyItemNames);
    });
  });

  describe('removeItems', () => {
    it('removes items with an exact name match and keeps the order of the rest', () => {
      addItems(database, CHAT, ['a', 'b', 'c', 'd']);
      removeItems(database, CHAT, ['b', 'd']);
      expect(getItems(database, CHAT)).toEqual(['a', 'c']);
    });

    it('ignores names that are not on the list', () => {
      addItems(database, CHAT, ['milk']);
      removeItems(database, CHAT, ['bread']);
      expect(getItems(database, CHAT)).toEqual(['milk']);
    });

    it('matches exactly: case differences are the domain logic\'s job, not the store\'s', () => {
      addItems(database, CHAT, ['Milk']);
      removeItems(database, CHAT, ['milk']);
      expect(getItems(database, CHAT)).toEqual(['Milk']);
    });

    it('does nothing when given no items', () => {
      addItems(database, CHAT, ['milk']);
      removeItems(database, CHAT, []);
      expect(getItems(database, CHAT)).toEqual(['milk']);
    });
  });

  describe('clearItems', () => {
    it('removes everything and returns how many items were removed', () => {
      addItems(database, CHAT, ['a', 'b', 'c']);
      expect(clearItems(database, CHAT)).toBe(3);
      expect(getItems(database, CHAT)).toEqual([]);
    });

    it('returns 0 for an empty list', () => {
      expect(clearItems(database, CHAT)).toBe(0);
    });
  });

  describe('chats are kept apart', () => {
    it('never mixes one chat\'s items with another\'s', () => {
      addItems(database, CHAT, ['milk']);
      addItems(database, OTHER_CHAT, ['milk', 'bread']);

      removeItems(database, CHAT, ['milk']);
      expect(getItems(database, CHAT)).toEqual([]);
      expect(getItems(database, OTHER_CHAT)).toEqual(['milk', 'bread']);

      expect(clearItems(database, OTHER_CHAT)).toBe(2);
      addItems(database, CHAT, ['eggs']);
      expect(getItems(database, CHAT)).toEqual(['eggs']);
    });
  });

  describe('the list survives a restart', () => {
    let temporaryDirectory: string;
    beforeEach(() => {
      temporaryDirectory = mkdtempSync(join(tmpdir(), 'grocery-bot-'));
    });
    afterEach(() => {
      rmSync(temporaryDirectory, { recursive: true, force: true });
    });

    it('keeps items after closing and reopening the database file', () => {
      const path = join(temporaryDirectory, 'grocery.sqlite');
      const firstConnection = openDatabase(path);
      addItems(firstConnection, CHAT, ['חלב', 'לחם']);
      firstConnection.close();

      const secondConnection = openDatabase(path);
      expect(getItems(secondConnection, CHAT)).toEqual(['חלב', 'לחם']);
      secondConnection.close();
    });
  });

  describe('all or nothing', () => {
    it('adds none of the items if one of them fails', () => {
      // A name that isn't text breaks the NOT NULL rule partway through the batch.
      const itemNamesWithOneInvalid = ['milk', null as unknown as string, 'eggs'];
      expect(() => addItems(database, CHAT, itemNamesWithOneInvalid)).toThrow();
      expect(getItems(database, CHAT)).toEqual([]);
    });
  });
});
