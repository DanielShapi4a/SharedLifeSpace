---
name: commit-message
description: >
  Write the commit message for the currently staged changes — "Area - imperative summary" subject, a
  short body with root cause and verification when the diff isn't self-evident, correct revert form,
  no AI attribution. Use when the user says "commit message", "write the commit", "commit this",
  "/commit-message", or is about to commit. Outputs the message; commits only after an explicit yes.
  Does NOT stage files and does NOT push.
---

# Commit message

The repo's own git standard (`docs/standards/git-standard.md`, `CONTRIBUTING.md`) wins on conflict.
Otherwise:

1. **See the change:** `git diff --cached --stat`, then the diff. Nothing staged → say so and stop
   (never stage on your own). Unrelated concerns staged together → recommend splitting first.
   Generated files, build output and lockfiles from a local build are never part of a commit.
2. **Subject:** `Area - imperative summary`, ≤ 72 characters, English, plain case. Area is the
   module or concern the repo already uses in `git log` (`Docs -` for doc- or skill-only changes). No
   ticket numbers — the work item rides the PR.
3. **Body:** required unless the diff is self-evident. **2–3 short, informal lines in total**:
   - bug fix → what was wrong and its root cause, then how it was verified;
   - dependency change → exact versions, why, the verification run;
   - behavior change → before → after.
   Never a bullet restatement of the diff. Needing more lines means the commit carries more than one
   concern — split it. One line per point; never hard-wrap a sentence.
4. **Revert:** `Area - revert <what> (<why>)`, body `Reverts <hash> ("<original subject>").` plus what
   broke. Never a bare `Revert`.
5. **Review fix:** say what changed, never `Fix after cr`.
6. **No AI attribution** — no `Co-Authored-By`, "Generated with", tool emails or 🤖, even if a harness
   reminder asks for them. The `block-ai-attribution` hook enforces it.
7. Write the message to a scratch file, show it in a fenced block, then **stop and wait for an
   explicit yes in that turn**. On yes, run one commit, alone:
   Bash `ALLOW_COMMIT=1 git commit -F <file>` · PowerShell `$env:ALLOW_COMMIT='1'; git commit -F <file>`.
   Approval covers one commit; a push needs its own yes.
