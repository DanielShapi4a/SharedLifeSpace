import type { DatabaseSync } from 'node:sqlite';
import { beforeEach, describe, expect, it } from 'vitest';
import { openDatabase } from '../storage/database.ts';
import { getItems } from '../storage/itemStore.ts';
import { handleMessage } from './handleMessage.ts';

// End to end through all four of Daniel's A1 tasks: these pass once parseCommand, applyCommand, the item store
// and formatReply are all done.

const CHAT = 'family@g.us';
const RLM = '‏';

const stripDirectionMarks = (reply: string | null): string | null =>
  reply === null ? null : reply.replace(/[‎‏⁦-⁩]/g, '');

let database: DatabaseSync;
beforeEach(() => {
  database = openDatabase(':memory:');
});

describe('handleMessage', () => {
  it('ignores ordinary chat and changes nothing', () => {
    expect(handleMessage(database, CHAT, 'מה נשמע?')).toBeNull();
    expect(getItems(database, CHAT)).toEqual([]);
  });

  it('adds, lists, removes and clears in Hebrew', () => {
    expect(stripDirectionMarks(handleMessage(database, CHAT, 'הוסף חלב, ביצים'))).toBe('✅ נוסף: חלב, ביצים');
    expect(stripDirectionMarks(handleMessage(database, CHAT, 'מה צריך?'))).toBe('🛒 רשימת קניות (2):\n• חלב\n• ביצים');
    expect(stripDirectionMarks(handleMessage(database, CHAT, 'קניתי חלב'))).toBe('🗑️ הוסר: חלב');
    expect(stripDirectionMarks(handleMessage(database, CHAT, 'מחק הכל'))).toBe('🧹 הרשימה נוקתה (פריט אחד)');
    expect(getItems(database, CHAT)).toEqual([]);
  });

  it('replies right-to-left in Hebrew', () => {
    expect(handleMessage(database, CHAT, 'רשימה')?.startsWith(RLM)).toBe(true);
  });

  it('works in English and saves to the database', () => {
    expect(stripDirectionMarks(handleMessage(database, CHAT, 'add milk and eggs'))).toBe('✅ Added: milk, eggs');
    expect(stripDirectionMarks(handleMessage(database, CHAT, 'add MILK'))).toBe('ℹ️ Already on the list: MILK');
    expect(getItems(database, CHAT)).toEqual(['milk', 'eggs']);
  });

  it('removes items whatever their case, using the spelling on the list', () => {
    handleMessage(database, CHAT, 'add Milk');
    expect(stripDirectionMarks(handleMessage(database, CHAT, 'bought milk'))).toBe('🗑️ Removed: Milk');
    expect(getItems(database, CHAT)).toEqual([]);
  });

  it('keeps each chat\'s list separate', () => {
    handleMessage(database, CHAT, 'add milk');
    handleMessage(database, 'other@g.us', 'add bread');
    expect(getItems(database, CHAT)).toEqual(['milk']);
  });
});
