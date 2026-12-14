import { describe, expect, it } from 'vitest';
import { fillPlaceholders, formatReply } from './formatReply.ts';
import { REPLY_TEXTS } from './replyTexts.ts';

const RLM = '‏';
const FIRST_STRONG_ISOLATE = '⁨';
const POP_DIRECTIONAL_ISOLATE = '⁩';

const isolate = (itemName: string): string => `${FIRST_STRONG_ISOLATE}${itemName}${POP_DIRECTIONAL_ISOLATE}`;
const hebrewLines = (...lines: string[]): string => lines.map((line) => `${RLM}${line}`).join('\n');

describe('fillPlaceholders', () => {
  it('fills every placeholder', () => {
    expect(fillPlaceholders('{a} and {b}', { a: 'x', b: 'y' })).toBe('x and y');
  });

  it('fills the same placeholder more than once', () => {
    expect(fillPlaceholders('{a}-{a}', { a: 'x' })).toBe('x-x');
  });

  it('returns text without placeholders unchanged', () => {
    expect(fillPlaceholders('no placeholders', { a: 'x' })).toBe('no placeholders');
  });

  it('ignores values that the template does not use', () => {
    expect(fillPlaceholders('{a}', { a: 'x', unused: 'y' })).toBe('x');
  });

  it('throws when a placeholder has no value, naming it', () => {
    expect(() => fillPlaceholders('{missing}', {})).toThrow(/missing/);
  });

  it('does not fill placeholders that arrive inside a value', () => {
    expect(fillPlaceholders('{a}', { a: '{b}', b: 'x' })).toBe('{b}');
  });

  it('works with Hebrew templates', () => {
    expect(fillPlaceholders('נוסף: {items}', { items: 'חלב' })).toBe('נוסף: חלב');
  });
});

describe('formatReply', () => {
  describe('added', () => {
    it('lists added items in Hebrew, right-to-left', () => {
      expect(formatReply({ type: 'added', added: ['חלב', 'ביצים'], alreadyOnList: [], lang: 'he' })).toBe(
        hebrewLines(`✅ נוסף: ${isolate('חלב')}, ${isolate('ביצים')}`),
      );
    });

    it('lists added items in English with no line mark', () => {
      expect(formatReply({ type: 'added', added: ['milk'], alreadyOnList: [], lang: 'en' })).toBe(
        `✅ Added: ${isolate('milk')}`,
      );
    });

    it('adds a second line for items already on the list', () => {
      expect(formatReply({ type: 'added', added: ['milk'], alreadyOnList: ['eggs'], lang: 'en' })).toBe(
        `✅ Added: ${isolate('milk')}\nℹ️ Already on the list: ${isolate('eggs')}`,
      );
    });

    it('only says "already on the list" when nothing new was added', () => {
      expect(formatReply({ type: 'added', added: [], alreadyOnList: ['חלב'], lang: 'he' })).toBe(
        hebrewLines(`ℹ️ כבר ברשימה: ${isolate('חלב')}`),
      );
    });

    it('isolates English items inside a Hebrew reply', () => {
      expect(formatReply({ type: 'added', added: ['Coca Cola'], alreadyOnList: [], lang: 'he' })).toBe(
        hebrewLines(`✅ נוסף: ${isolate('Coca Cola')}`),
      );
    });
  });

  describe('removed', () => {
    it('lists removed items', () => {
      expect(formatReply({ type: 'removed', removed: ['חלב'], notOnList: [], lang: 'he' })).toBe(
        hebrewLines(`🗑️ הוסר: ${isolate('חלב')}`),
      );
    });

    it('adds a line for items that were not on the list', () => {
      expect(formatReply({ type: 'removed', removed: ['milk'], notOnList: ['bread', 'jam'], lang: 'en' })).toBe(
        `🗑️ Removed: ${isolate('milk')}\n❓ Not on the list: ${isolate('bread')}, ${isolate('jam')}`,
      );
    });

    it('only says "not on the list" when nothing was removed', () => {
      expect(formatReply({ type: 'removed', removed: [], notOnList: ['bread'], lang: 'en' })).toBe(
        `❓ Not on the list: ${isolate('bread')}`,
      );
    });
  });

  describe('list', () => {
    it('shows a header with the count and one line per item, in order', () => {
      expect(formatReply({ type: 'list', items: ['חלב', 'לחם', 'eggs'], lang: 'he' })).toBe(
        hebrewLines('🛒 רשימת קניות (3):', `• ${isolate('חלב')}`, `• ${isolate('לחם')}`, `• ${isolate('eggs')}`),
      );
    });

    it('works in English', () => {
      expect(formatReply({ type: 'list', items: ['milk'], lang: 'en' })).toBe(
        `🛒 Shopping list (1):\n• ${isolate('milk')}`,
      );
    });

    it('says the list is empty', () => {
      expect(formatReply({ type: 'list', items: [], lang: 'he' })).toBe(hebrewLines('🛒 הרשימה ריקה'));
      expect(formatReply({ type: 'list', items: [], lang: 'en' })).toBe('🛒 The list is empty');
    });
  });

  describe('cleared', () => {
    it('uses the plural for several items', () => {
      expect(formatReply({ type: 'cleared', count: 3, lang: 'he' })).toBe(hebrewLines('🧹 הרשימה נוקתה (3 פריטים)'));
      expect(formatReply({ type: 'cleared', count: 3, lang: 'en' })).toBe('🧹 Cleared the list (3 items)');
    });

    it('uses the singular for one item', () => {
      expect(formatReply({ type: 'cleared', count: 1, lang: 'he' })).toBe(hebrewLines('🧹 הרשימה נוקתה (פריט אחד)'));
      expect(formatReply({ type: 'cleared', count: 1, lang: 'en' })).toBe('🧹 Cleared the list (1 item)');
    });

    it('says the list was already empty', () => {
      expect(formatReply({ type: 'cleared', count: 0, lang: 'en' })).toBe('🧹 The list was already empty');
    });
  });

  describe('help', () => {
    it('marks every Hebrew help line right-to-left', () => {
      expect(formatReply({ type: 'help', lang: 'he' })).toBe(hebrewLines(...REPLY_TEXTS.he.help.split('\n')));
    });

    it('returns the English help text unchanged', () => {
      expect(formatReply({ type: 'help', lang: 'en' })).toBe(REPLY_TEXTS.en.help);
    });
  });
});
