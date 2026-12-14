# Style guide — SharedLifeSpace

> **Status:** Current · **Updated:** 2026-12-14 · **Owner:** Daniel
>
> This repo's copy of Daniel's default style guide (`.claude/skills/pr-review/style-guide.md`). It wins over
> the default. Rule numbers match the default and the `/pr-review` checklist, and are append-only.
>
> **Read the adaptations first.** A rule listed there is changed or switched off for this repo, and a review
> never flags what an adaptation allows.

## Adaptations for this repo

The stack is TypeScript on Node with no build step (Node runs `.ts` files directly), plain SQLite, no UI
framework, and a learning goal. Where a default rule would block that, the rule bends:

| Rule | Adaptation | Why |
|---|---|---|
| §1.3 No `try/catch` in low-level functions | **Allowed in three cases only:** (1) undo, then rethrow (e.g. `ROLLBACK` a transaction); (2) add context, then rethrow with `cause` (`throw new Error('Migration 3 failed', { cause: error })`); (3) turn one **specific, expected** failure of untrusted input into a value (`null`, a rejected result), letting every other error through. **Boundaries** (message handler, HTTP endpoint, startup, reconnect loop) catch, log the cause and keep running. Prefer `try/finally` (no catch) for cleanup. **Always a BLOCK:** an empty catch, a catch-all that returns a default, logging and rethrowing at the same level. | A blanket ban forbids rollbacks, error context and input validation; these cases keep the rule's intent: errors are never hidden. |
| §15.1 No explanatory comments | **"Why" comments are allowed:** a short comment that records a decision, a constraint or a non-obvious reason (`// WAL: survives power loss on the Pi`). Comments that repeat **what** the code does are still a FLAG. A link to `SPEC.md` or an ADR counts as a "why". | Learning project: the reasons are part of what is being learned. |
| §21.3 Enums, not string literals | **Use string-literal unions** for a set of kinds (`type: 'add' \| 'remove'`), with exhaustive `switch` or `Record<Kind, X>` handling. **Never the `enum` keyword.** | Node's built-in TypeScript support only strips types, and `enum` generates code, so it can't run. The compiler still checks every literal. |
| §21.2 No indexed-access types | Allowed only to **derive** a union from a single source (`Command['type']`), never to copy a field type. | Keeps one source of truth for the union (§18.1). |
| §8, §9, §11, §12, §13, §17.2, §19 | **N/A** until a web UI exists. | No React, no store, no styles. |
| §20.3, §20.4 (E2E) | **N/A** until there is an E2E suite. | |
| Checklist item 1 (formatter) | **N/A** until a formatter is chosen; record it here when it is. | No Prettier yet. |
| Pass B "ticket" | The ticket is the milestone in `docs/roadmap.md`, the rules in the app's `SPEC.md`, and the ADRs in `docs/decisions/`. | No ticket system. |
| B5 commit format | Per [git-standard](standards/git-standard.md). Commits before 2026-12-14 predate this rule. | |

Everything not listed applies as written below. Notably: arrow functions only (§1.2), tests beside the code
they test (§20.1), long informative names (§3.1), user-facing text in a per-domain text file (§5.2).

## 1. The core rules

- **1.1 Size:** files ≤ 500 lines, functions ≤ 50 (aim ~20). A guide, not a guillotine: keeping one
  logic in one file beats splitting it to meet the number.
- **1.2 Functional-first:** pure functions, composition, immutable data. Classes only when a framework
  needs one or encapsulated state genuinely pays. JS/TS: arrow functions only, `const`/`let`, no `var`.
- **1.3 Errors propagate:** no `try/catch` in simple or low-level functions; the top-level
  orchestrator or entry point handles them.
- **1.4 Single responsibility:** a file serves one purpose; only utility files hold several exports,
  and those share one domain.
- **1.5 Simple over clever:** avoid nested functions and loops; a function that grows complicated
  becomes one main function calling small, clear ones.
- **1.6 Ask, don't guess:** a case these rules don't cover is a question to the user, not a choice.

## 3. Naming & folders

- **3.1** Variables, functions, files and folders carry long, informative names.
- **3.2** A file is named after its single purpose; a component's file name equals the component name.
- **3.3** A name says what the thing is in this codebase, not where it came from (no design-tool layer
  names, no copied vendor names).
- **3.4** Props, parameters and returned fields say what they hold, with the unit when there is one
  (`rangeInMeters`, not `r`, `number` or `position`); one name never carries two meanings.
- **3.5** Organize by domain/feature, nested as deep as clarity needs; aim for 3–7 files per folder.
- **3.6** Functions are named verb-first by what they do (`buildRouteRequest`), never `xOf` / `routeRequestOf`.
- **3.7** No client, customer or country names in identifiers, file names or test titles.

## 4. Constants & config

- **4.1** Read config once at module top, never inside hot loops.
- **4.2** `UPPER_SNAKE_CASE` for config-derived values and named magic numbers.
- **4.3** No magic numbers inline in logic or markup — name them at module top. A value used only in
  a style file stays a literal there.
- **4.4** A value that differs per customer or deployment lives in config and is read from there; a
  value nobody changes is a constant, and no new key is added where an existing one answers.
- **4.5** A feature's constants live in one place, grouped in a short topic object (`TABLE.rangeStep`).
- **4.6** A function takes only the config values it reads, never the whole config object.

## 5. Text, secrets & logs

- **5.1** Scope: text a user reads. Object keys, enum values, log lines and test data are not this rule.
- **5.2** No hardcoded user-facing text or secrets in code: text in a per-domain text file, secrets and
  settings in config/env. Code reads them, never inlines them.
- **5.3** Dynamic text uses placeholders filled by one replacer helper, never concatenation.
- **5.4** User-facing messages name the effect in plain words; the technical cause goes to the log.
- **5.5** Never log secrets: log `error.message`, not a serialized HTTP error (it carries headers).

## 6. Imports & exports

- **6.1** All imports at the top of the file; never `require` (only with the user's explicit yes).
- **6.2** One component per component file; the file name is the component name.
- **6.3** Export only what another file imports.
- **6.4** No thin files: a file holding only an interface, a constant or trivial logic moves into its
  consumer or topic file.
- **6.5** Order inside a file: imports → exported constants and types → local types → local constants
  → functions. Only the code that is needed.

## 7. Shared code

- **7.1** Code moves to a shared package once two or more apps need it — not before. A helper with a
  single consumer stays with that consumer.
- **7.2** A new feature joins the existing module, layer, hook or palette that fits before creating a
  new one.

## 8. Styling

- **8.1** Styles live in a sibling `<component>.css.ts` (styled-components) or the repo's equivalent;
  no inline styles, no plain CSS files. One or two SVG attributes may stay inline.
- **8.2** Transient styled props take the `$` prefix and are typed in the generic, not via a separate
  interface.
- **8.3** Colours come from the theme, never literals; theme values are read where they are used,
  never passed down as props.
- **8.4** Sizes and spacing come from theme tokens where they exist, else `fr` grid columns over fixed `px`.
- **8.5** Small state → colour picks use one named palette key per state and plain conditions, not a
  state-keyed map.

## 9. Store access

- **9.1** Read through named selectors (`createSelector`), never inline `state => state.x.y` in a component.
- **9.2** Write only through action creators.

## 10. State sharing

- **10.1** App-wide state → the store; a subtree needing many props → context; reusable stateful
  logic → a custom hook.
- **10.2** Pass only what the receiver can't reach itself: a static import, a module constant, a theme
  value or a field of an object already passed is read where it is used, not passed down. A value is
  not threaded through layers when the last one can read or derive it.
- **10.3** No module-level `let` counters or "latest request" bookkeeping for async staleness.
- **10.4** A value lives with the data it varies with: per-request data travels on the request, not in
  process-wide settings.

## 11. Component structure

- **11.1** A fixed order inside a component: store reads → state → derived values → handlers → return.
- **11.2** Props are a named `interface XxxProps`, destructured in the signature.
- **11.3** Hooks and parameters are typed explicitly.
- **11.4** Stable, scope-independent functions are hoisted above the component.

## 12. Effects

- **12.1** Avoid `useEffect`: prefer derived values, event handlers or a custom hook. A small effect may
  stay in its component.
- **12.2** An effect that stays has one concern, a correct dependency array and cleanup.

## 13. Memoization

- **13.1** `useCallback` / `useMemo` only where a measured or structural need exists, never by reflex.

## 14. One logic per unit

- **14.1** A component or function does one thing; unrelated concerns split. Exception: one cohesive
  logic stays together even past the size guide.

## 15. Comments

- **15.1** No explanatory comments — the fix is clearer code (names, extraction), not a better
  comment. Dense but tested code may stand.
- **15.2** A TODO that records an open question belongs in the ticket, not the code.

## 16. No-op movement

- **16.1** A diff holds only lines that change behavior or fix a real convention issue — no moves,
  reorders or reformatting of untouched code.

## 17. Variant selection

- **17.1** A choice that depends on an enum is an exhaustive enum-keyed map (`Record<Enum, X>`), not an
  `if`/`switch` chain; one runtime default for values arriving from outside.
- **17.2** Maps are named `<value>By<Key>` with full words on both sides (`iconByOrderStatus`).

## 18. Duplication & dead code

- **18.1** One source per shape and per logic: a block that appears twice is extracted.
- **18.2** No dead code: unused values, union members no caller builds, unused props or exports.
- **18.3** Functional-first inside functions: no `let` assigned through an `if/else` chain where an
  expression or early return does.
- **18.4** One home per kind of thing: a new helper doesn't redo one the codebase already has, and one
  change doesn't give one kind of thing two homes.
- **18.5** No parameter every caller passes the same value — it is a constant inside the function.

## 19. SVG & design exports

- **19.1** Converting an SVG or design export to code is a rewrite: strip the export's scaffolding,
  name parts for what they show, read colours from the theme, take state as props.

## 20. Tests

- **20.1** A unit test sits beside the code it tests (`<name>.test.ts` next to `<name>.ts`).
- **20.2** No new fixture modules: builders and fakes stay in the test file that uses them.
- **20.3** E2E tests sit on top of existing logic: never change app logic for a test; reuse selectors;
  no fixed waits.
- **20.4** Once build + e2e + a smoke run prove a change, don't add component tests for the same thing.

## 21. Types & contracts

- **21.1** `unknown` only at the conversion point (the raw wire message and its guard).
- **21.2** No indexed-access types (`Config["x"]`) and no `Partial` / `Pick` / `Omit` on an interface —
  write a named interface.
- **21.3** A set of states, kinds or styles is an enum, not string literals; enums hold only values a
  producer really returns (no sentinel nobody sends).
- **21.4** A type guard checks everything it narrows to; a cast is not a guard.
- **21.5** `x != null` over runtime `typeof` checks.
- **21.6** A contract that crosses a process or package boundary is typed on both sides from one
  shared definition.
