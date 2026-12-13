/**
 * Turns one chat message into a grocery command, or `null` when the message isn't for the bot.
 *
 * The rules are in ../../SPEC.md and the examples are in ../../test/parseCommand.test.ts.
 * This file must stay pure: no WhatsApp, no database, no clock, no randomness.
 */

/** Language of the command, which is also the language the bot replies in. */
export type Lang = 'he' | 'en';

export type Command =
  | { type: 'add'; items: string[]; lang: Lang }
  | { type: 'remove'; items: string[]; lang: Lang }
  | { type: 'list'; lang: Lang }
  | { type: 'clear'; lang: Lang }
  | { type: 'help'; lang: Lang };

export function parseCommand(text: string): Command | null {
  void text;
  throw new Error('parseCommand is not implemented yet. See apps/grocery-bot/SPEC.md');
}
