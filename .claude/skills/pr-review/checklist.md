# Pass A and Pass B — the checklist

Item numbers match the style guide's sections; the guide holds the rule, this file what to look for.
React/TypeScript items (8, 9, 11–13, 17, 19) apply only where the repo uses that stack.

## Pick the items the change needs

Run only the items its files and logic touch, and name the ones skipped. A rule broken in several
places is one finding listing every location.

| The change touches | Items |
|---|---|
| any source file | 2, 3, 4, 6, 10, 15, 16, 18, 21 |
| UI components and hooks | + 5, 9, 11–14, 17 |
| styles, theme, SVG | 8, 19 |
| a text file or user-visible string | 5 |
| a new export, a shared package, a second app | 7, 18 |
| an enum or a choice between variants | 17 |
| tests, test config, type-check config | 20 |
| any file | 1 — the repo's formatter in check mode (`npx prettier --check "<paths>"`) |

## Pass A — conventions

For each item picked, read **every numbered rule** of the style-guide section with the same number
(in its adapted form, if the repo's style guide adapts it) against each changed file. Cite the rule number in the finding (`§8.3`). A line below adds only how to
find a breach that the rule text alone doesn't say.

1. **Formatting** — the formatter in check mode; NIT only.
2. **Files & functions** (§1, §18.3) — measure every changed file and function.
3. **Naming** (§3, §17.3) — read every new prop, parameter, returned field and function name on its
   own: does it say what it holds or does, without the code around it?
4. **Constants & config** (§4) — grep the config files for an existing key before accepting a new one.
5. **Text, secrets, logs** (§5) — for each user-facing message, find the log line that carries its cause.
6. **Imports & exports** (§6) — list every component in each component file; `git grep` each new export
   outside its own file.
7. **Shared packages** (§7) — find the feature's existing module, hook or layer before accepting a new one.
8. **Styles & theme** (§8) — grep the style diff for literal colours and fixed `px` where tokens exist.
9. **Store access** (§9).
10. **State sharing** (§10) — for every new prop or parameter, check whether the receiver could import,
    read or derive it; follow a value through every layer it crosses.
11. **Component structure** (§11).
12. **Effects** (§12).
13. **Memoization** (§13).
14. **One logic per unit** (§14) — judgment; respect the cohesion exception.
15. **Comments** (§15).
16. **No-op moves** (§16) — report both positions.
17. **Variant selection** (§17) — find every remaining `=== Enum.X` chain.
18. **Duplication & dead code** (§18) — name both locations and the extraction; for a removed import or
    call, `git grep` whether another file still uses the name; search for a helper that already does a
    new function's job.
19. **SVG / design exports** (§19).
20. **Tests** (§20).
21. **Types & contracts** (§21).

## Simplify, or keep the abstraction

Flag an abstraction that adds only a name: a wrapper that forwards or renames, an interface with one
implementation. Keep a single-use function that isolates real logic — a domain concept, a branch worth
its own test, or a caller kept within 50 lines and one concern; single use alone is not a finding.
Keeping a function is not keeping its file: a file left holding only that function and a few constants
moves into its consumer or topic file. Never recommend a refactor only because another shape is
possible.

## Pass B — ticket, scope, PR body

Run it when a ticket, PR body or decisions exist — ask if one is mentioned but missing. Cite the
ticket line, decision or standard for each.

- **B1 Scope** — files outside the ticket's scope or inside its out-of-scope list; drive-by work → its
  own PR, a rewrite of a sibling feature's code included. Report the root change, not its echoes
  (`git log -S<name>` before attributing).
- **B2 Decisions** — contradictions with the ticket, conversation or recorded decisions. A later
  decision beats the ticket text.
- **B3 Acceptance criteria** — met (file:line / test), not met, or visual-only.
- **B4 PR body** — claims the final diff contradicts, a behavior change the body doesn't state, Run &
  verify without results, an unticked or dishonest docs box, a UI change without screenshots.
- **B5 Commits** — subject not `Area - imperative summary`, a long or missing body where the change
  isn't self-evident, several concerns in one commit, any AI attribution.
