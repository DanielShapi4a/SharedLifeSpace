# Git standard — commits, branches, reverts

> **Status:** Current · **Updated:** 2026-12-14 · **Owner:** Daniel

## 1. Subject line

```
Area - imperative summary of the change
```

- **`Area`** = the subsystem, feature or concern, Title Case, from one shared vocabulary that PR
  titles use too: `Bot` (grocery bot), `Cloud` (home cloud), `CI` (workflows), `Tooling` (hooks, settings, scripts), `Docs`.
  Doc- and skill-only changes are always `Docs - <what>`.
- ≤ 72 characters, English, plain imperative. No ticket numbers — the work item rides the PR.
- **Check:** the subject matches `^[A-Z][\w /&-]+ - \S` (or is a merge or revert per §3).

## 2. Body

Required whenever the diff doesn't explain itself: a bug fix (root cause + how verified), a
dependency change (exact versions + why + verification), a behavior change (before → after). Not
required for a typo, a rename, a single self-evident line.

- **2–3 short, informal lines** — a colleague reading `git log`, not a report. Needing more means the
  commit carries more than one concern: split it. The long form goes in the PR description.
- **One line per point** — never hard-wrap a sentence; the 72 limit is for the subject only.
- **Not a diff restatement** — "Updated X, upgraded Y" belongs nowhere unless it carries versions and
  reasons.

## 3. Reverts — never bare

```
Area - revert <what> (<why>)

Reverts <hash> ("<original subject>"). <What broke / why it goes back.>
```

## 4. Review-fix commits

Say what changed (`API - validate the page size per review`), never `Fix after cr`.

## 5. No AI attribution

No `Co-Authored-By: <AI>`, no "generated with", no AI author emails, no robot emoji — in commits,
tags, PRs or tickets. Naming the tooling descriptively ("Add Claude Code hooks") is fine. A
PreToolUse hook enforces this for agents; reviewers enforce it everywhere else.

## 6. Branches

- `<type>/<kebab-slug>`, `type` ∈ `feature | fix | docs | infra`; lowercase, no spaces.
- Exception: a cloud session may be assigned a fixed working branch by its environment (e.g. `main-5jmz0h`); work there and say so in the PR.
- Delete the source branch on merge. Long-lived branches: `<default-branch>` and release branches only.
- Never force-push a branch someone else works on — merge the remote in and push normally.

## 7. Identity

One git identity per developer per host, identical on commits and merges. Generated build output,
local lockfile churn and secrets are never committed.

## 8. Granularity

One concern per commit; most commits touch a few files. Dependency bumps and integrations are the
legitimate exceptions — say so in the subject.

## 9. Agent commits and pushes

An agent shows the commit message (or the branch and commits to push), stops, and waits for an
explicit yes in that turn. One yes covers one action. The approval-guard hook enforces the stop.
