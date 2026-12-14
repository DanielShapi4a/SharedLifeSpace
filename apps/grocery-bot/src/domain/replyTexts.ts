// Every word the bot says lives here (style guide §5.2). {placeholders} are filled by fillPlaceholders.
import type { Lang } from './command.ts';

export interface ReplyTexts {
  added: string;
  alreadyOnList: string;
  removed: string;
  notOnList: string;
  listHeader: string;
  listItem: string;
  listEmpty: string;
  clearedMany: string;
  clearedOne: string;
  clearedNone: string;
  help: string;
}

export const REPLY_TEXTS: Record<Lang, ReplyTexts> = {
  he: {
    added: '✅ נוסף: {items}',
    alreadyOnList: 'ℹ️ כבר ברשימה: {items}',
    removed: '🗑️ הוסר: {items}',
    notOnList: '❓ לא ברשימה: {items}',
    listHeader: '🛒 רשימת קניות ({count}):',
    listItem: '• {item}',
    listEmpty: '🛒 הרשימה ריקה',
    clearedMany: '🧹 הרשימה נוקתה ({count} פריטים)',
    clearedOne: '🧹 הרשימה נוקתה (פריט אחד)',
    clearedNone: '🧹 הרשימה כבר ריקה',
    help: [
      '🤖 פקודות:',
      'הוסף חלב, ביצים',
      'קניתי חלב',
      'מה צריך?',
      'מחק הכל',
    ].join('\n'),
  },
  en: {
    added: '✅ Added: {items}',
    alreadyOnList: 'ℹ️ Already on the list: {items}',
    removed: '🗑️ Removed: {items}',
    notOnList: '❓ Not on the list: {items}',
    listHeader: '🛒 Shopping list ({count}):',
    listItem: '• {item}',
    listEmpty: '🛒 The list is empty',
    clearedMany: '🧹 Cleared the list ({count} items)',
    clearedOne: '🧹 Cleared the list (1 item)',
    clearedNone: '🧹 The list was already empty',
    help: [
      '🤖 Commands:',
      'add milk, eggs',
      'bought milk',
      'list',
      'clear',
    ].join('\n'),
  },
};
