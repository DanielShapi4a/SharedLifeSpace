/**
 * Reads and writes grocery items in SQLite. Rules: ../../SPEC.md ("Storage").
 * Examples: ../../test/itemStore.test.ts.
 *
 * Every function takes the open database and the chat (WhatsApp group) it works on.
 */
import type { DatabaseSync } from 'node:sqlite';

/** Item names for one chat, oldest first. */
export function getItems(db: DatabaseSync, chatId: string): string[] {
  void db;
  void chatId;
  throw new Error('getItems is not implemented yet. See apps/grocery-bot/SPEC.md');
}

/** Appends items to the end of one chat's list. */
export function addItems(db: DatabaseSync, chatId: string, names: readonly string[]): void {
  void db;
  void chatId;
  void names;
  throw new Error('addItems is not implemented yet. See apps/grocery-bot/SPEC.md');
}

/** Removes items whose name matches exactly. Names that aren't there are ignored. */
export function removeItems(db: DatabaseSync, chatId: string, names: readonly string[]): void {
  void db;
  void chatId;
  void names;
  throw new Error('removeItems is not implemented yet. See apps/grocery-bot/SPEC.md');
}

/** Removes all of one chat's items and returns how many were removed. */
export function clearItems(db: DatabaseSync, chatId: string): number {
  void db;
  void chatId;
  throw new Error('clearItems is not implemented yet. See apps/grocery-bot/SPEC.md');
}
