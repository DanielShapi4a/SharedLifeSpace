import { describe, expect, it } from 'vitest';
import { parseCommand, type Command } from '../src/domain/command.ts';

type Case = [message: string, expected: Command | null];

function runCases(cases: Case[]) {
  it.each(cases)('%j', (message, expected) => {
    expect(parseCommand(message)).toEqual(expected);
  });
}

describe('parseCommand', () => {
  describe('add', () => {
    runCases([
      ['הוסף חלב', { type: 'add', items: ['חלב'], lang: 'he' }],
      ['תוסיף חלב', { type: 'add', items: ['חלב'], lang: 'he' }],
      ['תוסיפי עגבניות', { type: 'add', items: ['עגבניות'], lang: 'he' }],
      ['להוסיף לחם', { type: 'add', items: ['לחם'], lang: 'he' }],
      ['add milk', { type: 'add', items: ['milk'], lang: 'en' }],
      ['ADD Milk', { type: 'add', items: ['Milk'], lang: 'en' }],
    ]);
  });

  describe('remove', () => {
    runCases([
      ['הסר חלב', { type: 'remove', items: ['חלב'], lang: 'he' }],
      ['תוריד ביצים', { type: 'remove', items: ['ביצים'], lang: 'he' }],
      ['מחק לחם', { type: 'remove', items: ['לחם'], lang: 'he' }],
      ['קניתי חלב, לחם', { type: 'remove', items: ['חלב', 'לחם'], lang: 'he' }],
      ['remove milk', { type: 'remove', items: ['milk'], lang: 'en' }],
      ['delete eggs', { type: 'remove', items: ['eggs'], lang: 'en' }],
      ['Bought bread', { type: 'remove', items: ['bread'], lang: 'en' }],
    ]);
  });

  describe('list, clear, help', () => {
    runCases([
      ['רשימה', { type: 'list', lang: 'he' }],
      ['מה צריך?', { type: 'list', lang: 'he' }],
      ['מה חסר', { type: 'list', lang: 'he' }],
      ['list', { type: 'list', lang: 'en' }],
      ['List?', { type: 'list', lang: 'en' }],
      ['show list', { type: 'list', lang: 'en' }],
      ['what do we need?', { type: 'list', lang: 'en' }],
      ['נקה רשימה', { type: 'clear', lang: 'he' }],
      ['תנקה', { type: 'clear', lang: 'he' }],
      ['clear', { type: 'clear', lang: 'en' }],
      ['clear list!', { type: 'clear', lang: 'en' }],
      ['עזרה', { type: 'help', lang: 'he' }],
      ['help', { type: 'help', lang: 'en' }],
    ]);
  });

  describe('the longest keyword wins', () => {
    runCases([
      // "מחק" alone means remove, but "מחק הכל" means clear the whole list.
      ['מחק הכל', { type: 'clear', lang: 'he' }],
      // "clear list" is clear, not "clear" followed by junk.
      ['clear list', { type: 'clear', lang: 'en' }],
    ]);
  });

  describe('splitting items', () => {
    runCases([
      ['הוסף חלב, ביצים, לחם', { type: 'add', items: ['חלב', 'ביצים', 'לחם'], lang: 'he' }],
      ['הוסף חלב\nביצים\nלחם', { type: 'add', items: ['חלב', 'ביצים', 'לחם'], lang: 'he' }],
      ['add milk and eggs', { type: 'add', items: ['milk', 'eggs'], lang: 'en' }],
      ['add milk, eggs and bread', { type: 'add', items: ['milk', 'eggs', 'bread'], lang: 'en' }],
      // "and" only splits as a whole word: "sandwich" stays whole.
      ['add sandwich bags', { type: 'add', items: ['sandwich bags'], lang: 'en' }],
      ['add  milk ,  eggs ,, ', { type: 'add', items: ['milk', 'eggs'], lang: 'en' }],
      ['הוסף   גבינה    צהובה  ', { type: 'add', items: ['גבינה צהובה'], lang: 'he' }],
    ]);
  });

  describe('separators and spacing', () => {
    runCases([
      ['add: milk', { type: 'add', items: ['milk'], lang: 'en' }],
      ['הוסף: חלב', { type: 'add', items: ['חלב'], lang: 'he' }],
      ['   הוסף חלב   ', { type: 'add', items: ['חלב'], lang: 'he' }],
    ]);
  });

  describe('right-to-left direction marks from phones', () => {
    runCases([
      ['‏הוסף חלב', { type: 'add', items: ['חלב'], lang: 'he' }],
      ['⁧הוסף חלב⁩', { type: 'add', items: ['חלב'], lang: 'he' }],
      ['‎add milk‎', { type: 'add', items: ['milk'], lang: 'en' }],
    ]);
  });

  describe('lang follows the keyword, not the items', () => {
    runCases([
      ['add חלב', { type: 'add', items: ['חלב'], lang: 'en' }],
      ['הוסף milk', { type: 'add', items: ['milk'], lang: 'he' }],
    ]);
  });

  describe('add or remove with no items asks for help', () => {
    runCases([
      ['הוסף', { type: 'help', lang: 'he' }],
      ['add', { type: 'help', lang: 'en' }],
      ['add:', { type: 'help', lang: 'en' }],
      ['קניתי , ,', { type: 'help', lang: 'he' }],
    ]);
  });

  describe('ordinary chat is ignored', () => {
    runCases([
      ['', null],
      ['   ', null],
      ['מה נשמע?', null],
      ['hello', null],
      // The keyword must come first.
      ['tell me what to add', null],
      // The keyword must be a whole word.
      ['addmilk', null],
      ['listen to this', null],
      // list, clear and help must be the whole message.
      ['רשימה של דברים לטיול', null],
      ['help me with the car', null],
      ['clear skies today', null],
    ]);
  });

  describe('stretch goals (not required for A1)', () => {
    it.todo('splits on the Hebrew prefix ו: "הוסף חלב וביצים" → ["חלב", "ביצים"]');
  });
});
