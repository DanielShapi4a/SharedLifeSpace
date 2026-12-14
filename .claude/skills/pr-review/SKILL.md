---
name: pr-review
description: >
  Review code changes before opening or merging a PR — a branch, a single pushed commit, a range, or a
  re-review of fixes since a reviewed commit. Use when the user says "review this PR", "review my
  changes", "review this commit", "re-review", "PR review", "review before I push", or "/pr-review", or
  pastes a ticket or PR description with a branch to review. Checks conventions (style guide §§1–21),
  scope, acceptance criteria and the PR body, and for code changes also correctness: it traces callers
  and runtime flows, runs the affected tests, plants bugs to test the tests, and labels what it could
  not verify. Every finding carries `file:line`, its consequence, why this change introduced it, a
  severity with its reason, and the fix. Read-only: does NOT fix, commit, push or change the working tree.
---

# PR review

**The rules:** the repo's own `docs/style-guide.md` when it exists, otherwise
[style-guide.md](style-guide.md) beside this file (section numbers = checklist numbers). The repo's
`CLAUDE.md`, coding-rules file (`.github/copilot-instructions.md`, `CONTRIBUTING.md`) and standards
docs **win over this file on conflict**. When the repo's style guide has an **Adaptations** section, read
it first: an adapted rule is checked in its adapted form, and a rule marked N/A or allowed there is never a
finding. Most code passes the compiler, the formatter and the tests,
and the defects that matter look right in the diff — a cache nothing invalidates, a test that cannot
fail, a key compared on only some of its fields. [harness.md](harness.md) looks outside the changed
lines for them.

## Depth — pick one and name it in the report

| Depth | When | Runs |
|---|---|---|
| **quick** | config or version bumps, renames, moves, ≤ ~20 changed lines with no logic | Pass A + Pass B |
| **full** — default for code | any logic, shared package, IPC, async, persistence, cache, test or tooling change | every phase of [harness.md](harness.md) + Pass A + Pass B |
| **re-review** `<reviewed-sha>` | fixes pushed after a review | full on `<reviewed-sha>..<tip>`, plus each earlier finding: fixed, and proven by a test that fails when the fix is reverted |

A safety-, money-, auth- or data-loss-critical path gets full depth however small the diff. A
docs-only diff goes to `/doc-review` instead.

## How to run

1. Read the repo's `CLAUDE.md`, the style guide, [checklist.md](checklist.md), and at full or
   re-review depth [harness.md](harness.md).
2. **Scope**: default `origin/<default-branch>...HEAD`; a named commit → `<sha>^..<sha>`; a named
   range/branch → that; re-review → `<reviewed-sha>..<tip>`. Record the merge-base, the target sha,
   whether the default branch moved under the changed files, and any uncommitted changes — never
   part of the review unless the user names them. Skip generated files and lockfiles in Pass A; full
   depth still reads `package.json` / `pyproject.toml`, test config and `tsconfig*.json`. If the
   target isn't checked out, read with `git show <sha>:<path>`.
3. **Read-only.** Never `checkout`, `switch`, `stash`, `reset`, `clean`, edit or commit in the user's
   working tree; run a branch's tests from a scratch extraction
   ([harness.md](harness.md#running-a-branchs-tests-without-checking-it-out)). Never run
   `npm run <script>` or another lifecycle script without the user's yes.
4. **Correctness first, then conventions.** At full depth, work the harness phases before Pass A, while
   attention is fresh. Then pick the Pass A items the change touches ([checklist.md](checklist.md)),
   run them per file, and Pass B when a ticket, PR body or decisions exist. Docs the change touches
   get `/doc-review`'s checks in the same report.
5. **Verify** every candidate (below), make the second pass, fill the completion gate.
6. **Report** with [report-template.md](report-template.md). Never fix unless asked; never commit.

## What goes in the report

- **Finding** — a confirmed defect, or a broken rule (coding rules, style guide, a standard, the
  ticket, a recorded decision). Every finding is something to fix; there is no "optional" finding.
- **Unverified risk** — plausible but not proven; say which evidence is missing.
- **Preference** — another shape no rule asks for: left out unless the user asks for preferences. If
  any line of the style guide, checklist or harness covers it, it is a finding, not a preference.

A finding carries six things:

1. **Location** — `path:line` at the reviewed tip, the smallest range.
2. **Problem** — what the code does, read from the code, not from names or the PR body.
3. **Consequence** — for a defect, the inputs or sequence that produce the wrong behavior and who
   sees it; for a convention, the concrete cost (what drifts, what the next change breaks).
4. **Introduced by** — the `+` or `-` line, or the commit, that brought it in.
5. **Severity and why** — the label and the one fact that sets it (for a convention, the rule `§N.k`).
6. **Fix** — the smallest correction, and the test that fails without it when there is one.

**Introduced** means a `+` line, a `-` line that removes the last user of something, code copied or
moved into a new file, or new code repeating a legacy pattern. Anything present at the merge-base is
**pre-existing**: it goes under *Notes*, labelled, never as a regression or in the verdict — including
code a merged-in base brought (`git diff <merge>^1 <merge>`).

**Don't flag:** non-user-facing strings (§5.1), untouched code, and anything a ticket or recorded
decision fixes or defers — if a decision leaves a consequence unhandled, report that consequence.

## Verification — every finding, every depth

- Know how execution reaches the line, the preconditions, and why validation, callers or tests don't
  stop it.
- Prove it where practical — an existing test, a test on a scratch copy, a probe, a planted bug,
  `git grep` for importers — and say which. What a probe or test reproduces is a finding; what you
  cannot prove is an *Unverified risk*.
- Never state a result without its output in this session; never mark an unperformed check as passed.
- A missing test is a finding when it hides a concrete risk or an explicit requirement, otherwise an
  Info testing gap. Every planted bug that survives is reported as one or the other, naming the plant.

## Severity

One label per finding; a broken rule with a defect behind it is reported once, on the defect scale.

**Defects** — correctness, state, async, data, security, performance, tests that cannot fail:

- **P0 critical** — broad security compromise or destructive failure needing immediate action.
- **P1 high** — major regression, data corruption, a broken critical workflow, silently wrong data
  shown to the user.
- **P2 medium** — a limited functional defect, a reliability issue, or a maintainability problem with
  a concrete negative consequence.
- **P3 low** — a minor defect or a worthwhile improvement with limited impact.
- **Info** — a testing gap or observation that still asks for a change.

The reason states impact and likelihood. A path nothing can reach is not P2; a defect in a new API
whose callers are already planned is rated by its impact once they land and marked *latent*.

**Conventions** (Pass A, Pass B):

- **BLOCK** — `require`, hardcoded user-facing text or secret, `try/catch` in a low-level function,
  needless `class`, inline styles / plain CSS files where the repo uses styled components, `var`, a
  `function` declaration in JS/TS, an introduced file > 500 or function > 50 lines — each unless the
  repo's style guide adapts that rule.
- **FLAG** — every other broken rule in [checklist.md](checklist.md). **NIT** — formatting only.

**Verdict:** *Changes requested* on any P0–P2, BLOCK or FLAG; *Approve with non-blocking
observations* when only P3, NIT or Info remain; *Approve* when clean.

## Completion gate — print it in every full or re-review report

Mark each ✅ done, **N/A** with the reason, or ⚠️ not done with the reason. Never ✅ an unperformed check.

| Check | |
|---|---|
| Scope, baseline and uncommitted changes established | |
| Complete diff read — added, modified, deleted, renamed, generated | |
| Checklist items picked for this change, skipped ones named | |
| Callers, consumers, runtime flows and process boundaries traced | |
| Correctness, state, lifecycle and async behavior evaluated | |
| Performance, security and maintainability evaluated | |
| Tests reviewed; key invariants checked with planted bugs | |
| Feasible verification run (tests, type-check, formatter, probes) | |
| Every finding re-checked: six fields, introduced (not pre-existing), not a decided item | |
| Independent second pass done | |
| Remaining uncertainty recorded | |
