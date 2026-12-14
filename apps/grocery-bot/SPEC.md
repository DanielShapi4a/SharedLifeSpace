# Grocery bot: command spec (milestone A1)

> **Status:** Current · **Updated:** 2026-12-14 · **Owner:** Daniel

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

---

# List logic: `applyCommand(items, command)`

Takes the current list (item names, oldest first) and a `Command`. Returns the new list and a `ListResult`
describing what happened, so the reply can say "added milk, eggs were already there".

## Rules

1. **Same item:** two names are the same item when they match after trimming, squashing spaces and ignoring
   upper/lower case. `Milk`, `milk` and ` MILK ` are one item. (Hebrew has no case, so Hebrew compares as is.)
2. **add:** each item not already on the list is appended at the end, spelled as typed. Items already on the
   list go to `alreadyOnList` (spelled as the user typed them now) and the list doesn't change for them. If the
   same item appears twice in one command, it is added once.
3. **remove:** each item on the list is removed and reported in `removed` **spelled as it was on the list**
   (`remove MILK` removes and reports `Milk`). Items not on the list go to `notOnList`, spelled as typed.
4. **list:** the list doesn't change; `items` is a copy of it.
5. **clear:** the list becomes empty; `count` is how many items were removed.
6. **help:** the list doesn't change.
7. **Order** is always kept: oldest item first.
8. **Pure:** never change the `items` array passed in. Return a new array.
9. The result's `lang` is the command's `lang`.

## Examples

| Items before | Command | Items after | Result |
|---|---|---|---|
| `[]` | add `['חלב', 'ביצים']` | `['חלב', 'ביצים']` | added `['חלב', 'ביצים']`, alreadyOnList `[]` |
| `['Milk']` | add `['milk', 'eggs']` | `['Milk', 'eggs']` | added `['eggs']`, alreadyOnList `['milk']` |
| `['Milk', 'eggs']` | remove `['MILK', 'bread']` | `['eggs']` | removed `['Milk']`, notOnList `['bread']` |
| `['a', 'b', 'c']` | clear | `[]` | cleared, count `3` |

## Out of scope for A1

- Quantities (`2 milk`), "did you mean...?" spelling suggestions, and Hebrew spelling variants (חלב / חלב 3%).

---

# Storage: `src/storage/itemStore.ts`

Four functions that read and write the `items` table (created in `src/storage/database.ts`). They are the bridge
between `applyCommand`'s result and the database: `added` → `addItems`, `removed` → `removeItems`, and so on.

## The table

| Column | Type | Meaning |
|---|---|---|
| `id` | INTEGER, auto-increment | Also gives the order: a lower id was added earlier |
| `chat_id` | TEXT | Which WhatsApp group the item belongs to |
| `name` | TEXT | The item, spelled as stored |
| `created_at` | TEXT | Filled in automatically |

## Rules

1. **Always use `?` placeholders** (`database.prepare('... WHERE chat_id = ?').all(chatId)`). Never build SQL by
   gluing strings together: a family member typing `'; DROP TABLE items; --` must just get a strange grocery
   item. This is called **SQL injection**, and there's a test for it.
2. **One chat at a time.** Every query filters by `chat_id`.
3. **Order:** `getItems` returns oldest first (`ORDER BY id`).
4. **Exact matching:** `removeItems` removes rows whose name is exactly equal. Deciding that `Milk` and `milk`
   are the same item is `applyCommand`'s job, which is why `removed` reports names spelled as on the list.
5. **All or nothing:** `addItems` and `removeItems` with several names run in one **transaction**
   (`BEGIN` … `COMMIT`; on error `ROLLBACK` and **rethrow**: case (1) of the style guide's §1.3 adaptation), so a failure halfway leaves the list unchanged.
6. `clearItems` returns how many rows it deleted. (`run()` tells you: look at its `changes` field.)

Useful docs: [node:sqlite](https://nodejs.org/api/sqlite.html) — `prepare`, `all`, `run`, `exec`.

---

# Replies: `src/domain/formatReply.ts`

`formatReply(listResult)` turns what happened into the message the bot sends. The words themselves live in
`src/domain/replyTexts.ts` (style guide §5.2); `formatReply` only picks and fills them.

## `fillPlaceholders(template, values)`

The one helper that fills `{name}` placeholders (style guide §5.3, never string concatenation).

1. Every `{name}` in the template is replaced by `values[name]`.
2. A `{name}` with no value is a bug: **throw** an `Error` that names the placeholder.
3. Unused values are fine. A template with no placeholders comes back unchanged.
4. One pass only: a value that itself contains `{something}` is inserted as is, never filled again.

## Message shapes

| `listResult` | Lines (in order) |
|---|---|
| `added` | `added` if anything was added · `alreadyOnList` if anything was already there |
| `removed` | `removed` if anything was removed · `notOnList` if anything wasn't on the list |
| `list`, empty | `listEmpty` |
| `list`, not empty | `listHeader` with `{count}`, then one `listItem` line per item, in list order |
| `cleared` | count 0 → `clearedNone` · 1 → `clearedOne` · more → `clearedMany` with `{count}` |
| `help` | `help` |

`{items}` is the item names joined with `", "`. Lines are joined with `"\n"`. Texts come from
`REPLY_TEXTS[listResult.lang]`.

## Right-to-left: why the invisible characters

WhatsApp guesses each line's direction from its first letter. Mixed Hebrew and English on one line, or a line
that starts with an emoji or a number, can come out scrambled (`:נוסף ✅ milk`). Two Unicode marks fix it:

1. **Isolate every item name:** wrap it in FSI `⁨` … PDI `⁩`. The item keeps its own direction and
   can't flip the punctuation around it. In both languages.
2. **Hebrew replies start every line with RLM `‏`**, so the line is right-to-left even when it starts with
   an emoji. English replies get no line mark.

The tests build expected strings with `isolate(...)` and `RLM` so they stay readable.
