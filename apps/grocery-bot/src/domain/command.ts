// Rules: SPEC.md ("Commands"). Pure: no WhatsApp, no database, no clock.

export type Lang = 'he' | 'en';

export type Command =
  | { type: 'add'; items: string[]; lang: Lang }
  | { type: 'remove'; items: string[]; lang: Lang }
  | { type: 'list'; lang: Lang }
  | { type: 'clear'; lang: Lang }
  | { type: 'help'; lang: Lang };

export const parseCommand = (messageText: string): Command | null => {
  void messageText;
  throw new Error('parseCommand is not implemented yet. See apps/grocery-bot/SPEC.md');
};
