import { describe, expect, it } from 'vitest';
import type { Command } from '../src/domain/command.ts';
import { applyCommand } from '../src/domain/groceryList.ts';

const add = (items: string[], lang: 'he' | 'en' = 'en'): Command => ({ type: 'add', items, lang });
const remove = (items: string[], lang: 'he' | 'en' = 'en'): Command => ({ type: 'remove', items, lang });

describe('applyCommand', () => {
  describe('add', () => {
    it('adds items to an empty list', () => {
      expect(applyCommand([], add(['חלב', 'ביצים'], 'he'))).toEqual({
        items: ['חלב', 'ביצים'],
        result: { type: 'added', added: ['חלב', 'ביצים'], alreadyOnList: [], lang: 'he' },
      });
    });

    it('appends new items at the end, keeping order', () => {
      expect(applyCommand(['bread'], add(['milk', 'eggs'])).items).toEqual(['bread', 'milk', 'eggs']);
    });

    it('does not add an item that is already on the list, ignoring case and spaces', () => {
      expect(applyCommand(['Milk'], add(['milk', ' MILK ', 'eggs']))).toEqual({
        items: ['Milk', 'eggs'],
        result: { type: 'added', added: ['eggs'], alreadyOnList: ['milk', ' MILK '], lang: 'en' },
      });
    });

    it('treats extra inner spaces as the same item', () => {
      expect(applyCommand(['גבינה צהובה'], add(['גבינה   צהובה'], 'he')).items).toEqual(['גבינה צהובה']);
    });

    it('adds a repeated item only once within one command', () => {
      expect(applyCommand([], add(['milk', 'Milk']))).toEqual({
        items: ['milk'],
        result: { type: 'added', added: ['milk'], alreadyOnList: ['Milk'], lang: 'en' },
      });
    });

    it('keeps the spelling the user typed for new items', () => {
      expect(applyCommand([], add(['Coca Cola'])).items).toEqual(['Coca Cola']);
    });
  });

  describe('remove', () => {
    it('removes items and reports them spelled as on the list', () => {
      expect(applyCommand(['Milk', 'eggs'], remove(['MILK', 'bread']))).toEqual({
        items: ['eggs'],
        result: { type: 'removed', removed: ['Milk'], notOnList: ['bread'], lang: 'en' },
      });
    });

    it('removes Hebrew items', () => {
      expect(applyCommand(['חלב', 'לחם', 'ביצים'], remove(['לחם'], 'he'))).toEqual({
        items: ['חלב', 'ביצים'],
        result: { type: 'removed', removed: ['לחם'], notOnList: [], lang: 'he' },
      });
    });

    it('reports everything as not on the list when the list is empty', () => {
      expect(applyCommand([], remove(['milk']))).toEqual({
        items: [],
        result: { type: 'removed', removed: [], notOnList: ['milk'], lang: 'en' },
      });
    });

    it('keeps the order of the remaining items', () => {
      expect(applyCommand(['a', 'b', 'c', 'd'], remove(['b', 'd'])).items).toEqual(['a', 'c']);
    });

    it('does not report the same item twice when it is named twice', () => {
      expect(applyCommand(['milk'], remove(['milk', 'MILK']))).toEqual({
        items: [],
        result: { type: 'removed', removed: ['milk'], notOnList: ['MILK'], lang: 'en' },
      });
    });
  });

  describe('list', () => {
    it('returns the items without changing the list', () => {
      expect(applyCommand(['חלב', 'לחם'], { type: 'list', lang: 'he' })).toEqual({
        items: ['חלב', 'לחם'],
        result: { type: 'list', items: ['חלב', 'לחם'], lang: 'he' },
      });
    });

    it('works on an empty list', () => {
      expect(applyCommand([], { type: 'list', lang: 'en' })).toEqual({
        items: [],
        result: { type: 'list', items: [], lang: 'en' },
      });
    });
  });

  describe('clear', () => {
    it('empties the list and reports how many items were removed', () => {
      expect(applyCommand(['a', 'b', 'c'], { type: 'clear', lang: 'en' })).toEqual({
        items: [],
        result: { type: 'cleared', count: 3, lang: 'en' },
      });
    });

    it('reports zero when the list was already empty', () => {
      expect(applyCommand([], { type: 'clear', lang: 'he' }).result).toEqual({ type: 'cleared', count: 0, lang: 'he' });
    });
  });

  describe('help', () => {
    it('does not change the list', () => {
      expect(applyCommand(['milk'], { type: 'help', lang: 'en' })).toEqual({
        items: ['milk'],
        result: { type: 'help', lang: 'en' },
      });
    });
  });

  describe('purity', () => {
    it('never changes the array it was given', () => {
      const before = Object.freeze(['milk', 'eggs']);
      const commands: Command[] = [
        add(['bread']),
        remove(['milk']),
        { type: 'list', lang: 'en' },
        { type: 'clear', lang: 'en' },
        { type: 'help', lang: 'en' },
      ];
      for (const command of commands) {
        applyCommand(before, command);
      }
      expect(before).toEqual(['milk', 'eggs']);
    });

    it('returns a new array, not the one it was given', () => {
      const before = ['milk'];
      expect(applyCommand(before, { type: 'list', lang: 'en' }).items).not.toBe(before);
      expect(applyCommand(before, { type: 'help', lang: 'en' }).items).not.toBe(before);
    });

    it('returns a list result whose items are not the list array itself', () => {
      const { items, result } = applyCommand(['milk'], { type: 'list', lang: 'en' });
      expect(result.type === 'list' && result.items).not.toBe(items);
    });
  });
});
