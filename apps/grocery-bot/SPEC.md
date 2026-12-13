# Grocery bot: command spec (milestone A1)

`parseCommand(text)` reads one chat message and returns a `Command`, or `null` when the message is ordinary
chat. The bot lives in a family group, so **when in doubt, return `null`**: a missed command is a small
annoyance, a bot that answers normal conversation is a big one.

## Commands

The message must **start** with a keyword. English keywords are case-insensitive. When several keywords match,
the **longest** wins (so `מחק הכל` is "clear", not "remove הכל").

| Command | Hebrew keywords | English keywords | Takes items? |
|---|---|---|---|
| `add` | הוסף · תוסיף · תוסיפי · להוסיף | add | Yes |
| `remove` | הסר · תסיר · תוריד · תורידי · מחק · תמחק · קניתי | remove · delete · bought | Yes |
| `list` | רשימה · מה צריך · מה חסר | list · show list · what do we need | No |
| `clear` | נקה רשימה · מחק הכל · תנקה | clear · clear list | No |
| `help` | עזרה | help | No |

`lang` is the language of the **keyword** that matched, not of the items: `add חלב` is English.

## Rules

1. **Clean the text first.** Remove invisible direction marks that phones insert around Hebrew
   (U+200E, U+200F, U+202A–U+202E, U+2066–U+2069). Then trim whitespace.
2. **Keyword boundary.** After the keyword comes the end of the message, whitespace, `:`, or one of `?`, `!`,
   `.`. So `List?` can be a command, but `addmilk` and `listen` are not.
3. **Commands with items (`add`, `remove`).** Everything after the keyword (and an optional `:`) is the item
   text. Split it on commas, new lines, and the English word `and` (as a whole word). Trim each item, squash
   repeated spaces inside it, and drop empty items. Keep the item's letters as typed (no lower-casing).
4. **Missing items.** `add` or `remove` with no items left after rule 3 returns `help` in the same language.
5. **Commands without items (`list`, `clear`, `help`).** The keyword must be the whole message, apart from
   trailing `?`, `!`, `.` and whitespace. `רשימה?` is a command; `רשימה של דברים לטיול` is chat (`null`).
6. Empty or whitespace-only messages return `null`.

## Examples

| Message | Result |
|---|---|
| `הוסף חלב, ביצים` | `{ type: 'add', items: ['חלב', 'ביצים'], lang: 'he' }` |
| `add milk and eggs` | `{ type: 'add', items: ['milk', 'eggs'], lang: 'en' }` |
| `קניתי לחם` | `{ type: 'remove', items: ['לחם'], lang: 'he' }` |
| `מה צריך?` | `{ type: 'list', lang: 'he' }` |
| `מחק הכל` | `{ type: 'clear', lang: 'he' }` |
| `add` | `{ type: 'help', lang: 'en' }` |
| `מה נשמע?` | `null` |

## Out of scope for A1 (later stretch goals)

- Hebrew "and" as a prefix: `חלב וביצים` → `['חלב', 'ביצים']`. Tricky because many words start with ו
  (וופל, ויטמינים). There is a `todo` test for it.
- Quantities (`add 2 milk`), duplicates and spelling variants. These belong to the list logic, not the parser.
