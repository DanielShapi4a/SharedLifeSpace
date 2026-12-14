// Rules: SPEC.md ("Replies"). Pure: turns a ListResult into the text the bot sends.
import type { ListResult } from './groceryList.ts';

export const fillPlaceholders = (template: string, values: Record<string, string>): string => {
  void template;
  void values;
  throw new Error('fillPlaceholders is not implemented yet. See apps/grocery-bot/SPEC.md');
};

export const formatReply = (listResult: ListResult): string => {
  void listResult;
  throw new Error('formatReply is not implemented yet. See apps/grocery-bot/SPEC.md');
};
