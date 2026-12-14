/**
 * What a command does to the grocery list. Rules: ../../SPEC.md ("List logic").
 * Examples: ../../test/groceryList.test.ts.
 *
 * Pure: takes the current items and a command, returns the new items and a description of what happened
 * (the reply text is built from that later). Never changes the array it receives.
 */
import type { Command, Lang } from './command.ts';

export type ListResult =
  | { type: 'added'; added: string[]; alreadyOnList: string[]; lang: Lang }
  | { type: 'removed'; removed: string[]; notOnList: string[]; lang: Lang }
  | { type: 'list'; items: string[]; lang: Lang }
  | { type: 'cleared'; count: number; lang: Lang }
  | { type: 'help'; lang: Lang };

export function applyCommand(
  items: readonly string[],
  command: Command,
): { items: string[]; result: ListResult } {
  void items;
  void command;
  throw new Error('applyCommand is not implemented yet. See apps/grocery-bot/SPEC.md');
}
