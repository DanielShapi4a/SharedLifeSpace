# Documentation standard

> **Status:** Current · **Updated:** 2026-12-14 · **Owner:** Daniel

How this repo documents itself. Scope: every `.md` in the repository. **A rule that can't be checked
is not a rule** — each rule says how to check it.

## 1. The status header

Every documentation file opens with one line under its title:

```markdown
> **Status:** Current | Draft | Superseded by [<file>](<path>) · **Updated:** 2026-12-14 · **Owner:** Daniel
```

- `Current` is a claim someone owns. `Draft` means "do not build on this yet".
- `Updated:` = content last changed or verified; bump it in the same commit that touches the doc.
- Decision records use `Accepted (YYYY-MM-DD)` instead — a decision is superseded, never updated.
- A superseded doc keeps its content and gains the pointer.
- **Check:** every `docs/**/*.md`, `README.md` and package README has the line.

## 2. The documentation tree — one question per file

| File | The one question it answers |
|---|---|
| `README.md` | how do I clone, run and build this? (thin — points down) |
| `CLAUDE.md` | how does a session (human or AI) work in this repo? |
| `docs/style-guide.md` | what are the coding rules? (numbered `N.k`, append-only) |
| `docs/architecture.md` | how do the processes, data flow and boundaries fit at runtime? |
| `docs/standards/*.md` | what is our documentation / git / PR standard? |
| `docs/decisions/` | what did we decide, when, and why? (ADRs) |
| `docs/roadmap.md` | what are the milestones and what is open? |
| `docs/research/` | what options did we compare for one decision? |
| `docs/learning-log/` | what did we learn in each milestone? |
| `apps/<app>/SPEC.md` | what exactly must this app's logic do? |
| `apps/<app>/README.md` | how do I run and test this app? |

A new document names the one question it answers that no existing file does — otherwise its content
belongs in an existing file.

## 3. Rules

1. **One source per fact.** A command, port, path, rule or inventory is authored in exactly one file;
   every other mention links to it. **Check:** grep the fact — two authored locations is the violation.
2. **Cite, don't restate.** Summaries and skills reference the owning section, not its text.
3. **Supersede, don't silently edit.** Changing a decision or claim flips the status or adds a dated
   correction in place: `> Corrected YYYY-MM-DD: <what was wrong>`. Typo fixes need nothing.
4. **Delete = repoint.** Removing or renaming a doc updates every referrer in the same commit.
   **Check:** no dangling `.md` links.
5. **Absolute dates only** — never "currently", "recently", "soon".
6. **Lean.** No history a reader doesn't need, no restated rules, no explaining what a link explains.
7. **Generated beats hand-maintained.** An inventory that can be generated is not hand-written prose.
8. **Doc-only commits** use `Docs - ` ([git-standard §1](git-standard.md)).

## 4. Definition of Complete

A change is complete when one PR contains, together:

1. the code and the tests it needs;
2. every document the change invalidates, updated — `docs/`, `CLAUDE.md` commands, package READMEs,
   skill files;
3. a PR body per [pr-standard](pr-standard.md), docs box ticked honestly;
4. the linked work item;
5. the pre-open gate run: relevant tests and the build.

The doc update is written by whoever wrote the code change — human or agent — in the same PR.

## 5. Package README stub

Three parts, ≤ 15 lines, plus the §1 header: **What** (one sentence) · **Entry points** (the 2–4
files a reader starts from) · **Consumed by** (who imports it). No API dumps.
