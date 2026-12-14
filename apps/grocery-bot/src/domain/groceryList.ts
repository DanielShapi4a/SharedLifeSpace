// Rules: SPEC.md ("List logic"). Pure: returns a new list and never changes the one it receives.
import type { Command, Lang } from './command.ts';

export type ListResult =
  | { type: 'added'; added: string[]; alreadyOnList: string[]; lang: Lang }
  | { type: 'removed'; removed: string[]; notOnList: string[]; lang: Lang }
  | { type: 'list'; items: string[]; lang: Lang }
  | { type: 'cleared'; count: number; lang: Lang }
  | { type: 'help'; lang: Lang };

export interface AppliedCommand {
  items: string[];
  result: ListResult;
}

export const applyCommand = (currentItems: readonly string[], command: Command): AppliedCommand => {
  void currentItems;
  void command;
  throw new Error('applyCommand is not implemented yet. See apps/grocery-bot/SPEC.md');
};
