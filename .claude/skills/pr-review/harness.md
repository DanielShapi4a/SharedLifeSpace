# Full-depth review harness

Loaded by [SKILL.md](SKILL.md) at **full** and **re-review** depth, **before** Pass A and Pass B. Work
the phases in order and keep a ledger — *area → evidence → verified / unverified* — so the completion
gate is filled from what was done. Try to prove the change wrong; a claim you did not check is
*unverified*, never a fact.

## 1 · The change and its intent

- Read the **complete** diff — added, modified, deleted, renamed and generated files — and the code
  around each hunk. Read the `-` lines as closely as the `+` lines: a removed import, call or check
  can leave an export, a branch or a guarantee with no user (`git grep` the name).
- State the intended behavior and acceptance criteria from the ticket, plan and decisions, and compare.
- Look for scope creep, unrelated changes, incomplete work, missing cleanup.
- Does it change a public API, data shape, persisted data, configuration, event, IPC message or another
  package's contract? Must existing behavior stay backward-compatible?
- **Merge-ups** — a range that merges in a base which changed behavior or types: re-run the affected
  tests and `tsc --noEmit` on the merged tree, and read every conflict resolution. A clean textual
  merge still breaks when the base deleted an export a test imports, made a field required that a
  fixture lacks, or changed an answer a test pins.

## 2 · Impact radius

Follow what depends on each significant change until the realistic failure path is clear: callers,
consumers of its output, state updates and subscriptions, data flow, shared types and constants, IPC /
serialization / persistence, error and cleanup paths, configuration and feature flags, existing tests.
When the change adds a field, a second source of truth or a new rule for an existing question, visit
**every** consumer, not only the one the change mentions.

Paths that are easy to miss (the repo's `CLAUDE.md` and architecture doc name its own):

- **Process boundary** — main / renderer / workers / server and client each hold their own copy of a
  module. A cache or singleton filled in one process is empty in the other.
- **User actions that change the same data at runtime** — find the handlers that touch it; any cache
  over that data needs an invalidation path.
- **Hot paths** — real-time streams, per-frame or per-request work; anything on them is hot.
- **Variants, tenants and flags** — apps sharing a library, feature flags and per-customer configs.
  Check every variant the change reaches; before calling a variant-specific behavior a defect, find
  which variants reach it: a path none of them reaches is not a finding.

## 3 · Correctness — try to disprove it

- **Logic** — conditions, comparisons, boundaries, defaults and fallbacks, ordering, missing or
  duplicated side effects, units and precision; `0`, `""`, `false`, `null`, `undefined` as valid values.
- **State and lifecycle** — stale state and closures, dependency arrays, shared mutation, lost or
  duplicated updates, cleanup and leaks, init / reset / teardown / re-entry; startup order (work that
  logs or emits before its logger, window or connection exists); module-level state that async calls
  race on. For held or cached state, list every event that must clear or refresh it (reset, new input,
  close, disconnect, restart) and check each one.
- **Equality, keys and caches** — a "same input?" check compares every field that changes the
  answer, symmetrically, against the data the held answer was computed from (not the caller's current
  copy). Probe both directions, an extra or missing field, and one field at a time.
- **Async** — races and out-of-order replies, missing awaits, swallowed errors, unhandled rejections,
  work after disposal, overlapping operations.
- **Data and contracts** — validation, lost fields, assumptions about external or persisted data,
  absent optional data; missing values (`NaN`, `Infinity`, no-data) reaching a comparison that reads
  them as valid; a request/reply contract typed on one side only.
- **User text and logs** — a message that folds several causes into one plain state needs the cause
  in the application log.
- **Errors** — exceptions escaping their boundary, errors ignored or transformed, failure paths that
  leave inconsistent state, fallbacks that hide a broken state.

Common traps: axis or argument order (`lat, lon` vs `[lon, lat]`); units (degrees vs radians, metres
vs km, ms vs s); a no-data value that is also a real value; `Number("") === 0`; float32 vs float64
comparisons; off-by-one and half-open ranges; time zones.

## 4 · Architecture and quality

More than one source of truth, deep branching, unneeded state or effects, a cache keyed by object
identity, avoidable new dependencies, changes that make testing or debugging harder. For every new
function, search the repo for one that already does its job — grep the core API it calls (a DOM or
Node call, a library function, a constant), not only its name. Abstractions:
[checklist.md](checklist.md#simplify-or-keep-the-abstraction).

## 5 · Performance

Name the workload first: the hot path, re-renders on streamed data, loops over large data, work redone
on every render or request, requests per user action (count them), unbounded caches or retries,
blocking work on a main or event-loop thread. No speculative micro-optimizations — but avoidable
work the code itself shows (an object or buffer allocated on every call, even when unused) is a
finding without a timing; a measurement only sets its severity.

## 6 · Security and trust boundaries

Input validation at every trust boundary (HTTP, IPC, files, queues); exposed surfaces; filesystem
access and process execution; secrets in logs, files or errors — `JSON.stringify` of an axios error
carries the request headers, `Authorization` included, so log `error.message`; dependency and build
changes. Report only what the code path supports.

## 7 · Stack checks — the ones the change touches

- **TypeScript** — narrowing and nullability, promises, reference equality, unsafe casts and generics,
  ESM / CommonJS differences.
- **React** — hook rules and deps, stale closures, effect cleanup, keys, unstable identities feeding
  memoization.
- **Redux** — mutation, selectors returning new references, reducer transitions, action ordering.
- **Electron / IPC / HTTP APIs** — direction, payload contract, listener registration and cleanup,
  exposed surface, dev vs packaged builds.
- **Python** — mutable default arguments, late-binding closures, `is` vs `==`, sync calls inside async.
- **Test runner** — a transpile-only setup (ts-jest `isolatedModules`, esbuild, swc) skips
  type-checking, so run the type-checker separately.

## 8 · Tests, reviewed as hard as the code

For each significant behavior, name the invariant, find the test, and ask whether it **fails** when
the bug is present: plant the bug in a scratch copy, run that one test, restore the file.

- **Plant several wrong versions** of a rule (coarser axis vs latitude only, longitude only, mean,
  finer axis); a test that rejects one can still accept another.
- **Plant deletions** too: remove each new state write, reset, guard or early return in turn. If
  nothing fails, the line is dead or untested — a finding either way.
- **Confirm the plant applied** exactly once before reading "survived".
- **Check the cases:** normal, boundary, failure and regression; inputs just outside the valid range;
  missing assertions; mocks that hide integration problems; hand-written fixtures where a recording
  exists — replay recorded fixtures against their source when it can be reached read-only.
- **Review the tests as code:** a title that claims a check no assertion makes; constants copied from
  config or another module instead of derived from it; a hand-written list of a type's fields that
  won't fail when the type gains one — tie it to the type (`Record<keyof T, true>`).
- A fix with no test that fails on revert is a testing gap.

## Adversarial questions

Smallest valid input? Largest realistic one? The dependency returns nothing, fails, or returns
something unexpected? It runs twice? Overlapping calls, or replies out of order? The resource is
destroyed mid-way? After reset? Which existing consumer is affected? What is the simplest sequence of
events that breaks it?

## Second pass

Go again with fresh eyes: overlooked failure paths, cross-file and cross-PR interactions, unverified
assumptions, the same kind of thing done two ways across the change's files. A "clean" from an earlier
round or another branch expires when a later commit touches its evidence — re-check at the reviewed
tip, and re-read a claim about another branch at that branch's tip sha. A suggested fix may cite only
what exists on the branch, must pass the rules it enforces, and adds no prop or parameter — it derives
from what is already passed. Then re-check every candidate against
SKILL.md's six fields.

## Running a branch's tests without checking it out

Everything happens in a scratch directory; the user's working tree stays untouched.

1. `git archive <sha> <paths> | tar -x -C <scratch>/<name>` — the package under test, anything whose
   tests the branch touches, and the root config (`tsconfig.json`, `pyproject.toml`).
2. Link dependencies instead of installing: a junction or symlink from `<scratch>/<name>/node_modules`
   to `<repo>/node_modules` (Windows: `New-Item -ItemType Junction`); for Python, run with the repo's
   virtualenv interpreter.
3. Monorepo packages still resolve to the user's checkout — map every package the branch changes to
   the scratch copy (Jest `moduleNameMapper` plus tsconfig `paths`, or `PYTHONPATH`), or the tests run
   against the user's code. Say so in the report.
4. Run the test runner and the type-checker from the repo's own install
   (`node <repo>/node_modules/jest/bin/jest.js --config <file>`, `tsc --noEmit -p <tsconfig>`).
5. **Delete the link first, on its own** (`[System.IO.Directory]::Delete("<junction>")`, `rm <link>`).
   Never delete a folder that still contains it recursively — the delete follows it into the real
   dependencies.

If the working tree is clean and the user agrees, checking the branch out is simpler — ask first.
