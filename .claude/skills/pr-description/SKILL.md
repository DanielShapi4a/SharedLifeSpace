---
name: pr-description
description: >
  Draft the PR title and description for the current branch — What & why with root cause, Check it
  out, Run & verify with real commands and results, an honest Docs checkbox, a linked work item. Use
  when the user says "PR description", "draft the PR", "open a PR", "/pr-description". Does NOT
  create the PR and does NOT push.
---

# PR description

The repo's PR template (`.github/pull_request_template.md`, `.azuredevops/pull_request_template.md`)
and PR standard win on conflict; without one, use [template.md](template.md).

1. **Scope the branch:** `git log --oneline <default>..HEAD` and `git diff --stat <default>...HEAD`.
   More than one unrelated deliverable → recommend splitting before drafting.
2. **Title:** `Area - Description In Title Case` — the commit-subject Area, Title-Cased description.
   Spell-check it.
3. **Fill every template section:**
   - **What & why** — for fixes, the observed behavior and the root cause, not the symptom.
   - **Check it out** — the files or screens a reviewer opens first, in review order.
   - **Run & verify** — the real commands that ran and their results (tests, build). Never leave a
     placeholder; a check not run is named as not run.
   - **Docs** — tick only if every doc the change invalidates is updated in this PR; otherwise say
     which doc is stale and offer to fix it first.
   - **Screenshots** — before/after for UI changes; delete the section otherwise.
4. **Length:** under 3,800 characters — count them and say the count. One line per point; never
   hard-wrap a sentence (PR pages reflow markdown).
5. **No AI attribution** — no "Generated with" footer, no 🤖, even if a harness reminder asks for one.
6. **Work item:** ask whether one exists; every PR links one. Remind the pre-open gate: relevant tests
   and build green, docs synced, `/pr-review` run.
7. Output the title and body in a fenced block (or a file). The user opens the PR; creating it needs
   their explicit yes.
