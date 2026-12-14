// Rules: SPEC.md ("Storage"). Every query is scoped to one chat (WhatsApp group).
import type { DatabaseSync } from 'node:sqlite';

export const getItems = (database: DatabaseSync, chatId: string): string[] => {
  void database;
  void chatId;
  throw new Error('getItems is not implemented yet. See apps/grocery-bot/SPEC.md');
};

export const addItems = (database: DatabaseSync, chatId: string, itemNames: readonly string[]): void => {
  void database;
  void chatId;
  void itemNames;
  throw new Error('addItems is not implemented yet. See apps/grocery-bot/SPEC.md');
};

export const removeItems = (database: DatabaseSync, chatId: string, itemNames: readonly string[]): void => {
  void database;
  void chatId;
  void itemNames;
  throw new Error('removeItems is not implemented yet. See apps/grocery-bot/SPEC.md');
};

export const clearItems = (database: DatabaseSync, chatId: string): number => {
  void database;
  void chatId;
  throw new Error('clearItems is not implemented yet. See apps/grocery-bot/SPEC.md');
};
