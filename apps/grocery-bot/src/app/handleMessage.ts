// The one path every chat message takes, whatever it came from (fake chat now, WhatsApp in A2).
import type { DatabaseSync } from 'node:sqlite';
import { parseCommand } from '../domain/command.ts';
import { formatReply } from '../domain/formatReply.ts';
import { applyCommand, type ListResult } from '../domain/groceryList.ts';
import { addItems, clearItems, getItems, removeItems } from '../storage/itemStore.ts';

const saveListResult = (database: DatabaseSync, chatId: string, listResult: ListResult): void => {
  switch (listResult.type) {
    case 'added':
      addItems(database, chatId, listResult.added);
      return;
    case 'removed':
      removeItems(database, chatId, listResult.removed);
      return;
    case 'cleared':
      clearItems(database, chatId);
      return;
    case 'list':
    case 'help':
      return;
  }
};

export const handleMessage = (database: DatabaseSync, chatId: string, messageText: string): string | null => {
  const command = parseCommand(messageText);
  if (command === null) {
    return null;
  }
  const { result } = applyCommand(getItems(database, chatId), command);
  saveListResult(database, chatId, result);
  return formatReply(result);
};
