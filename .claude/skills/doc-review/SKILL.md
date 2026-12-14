---
name: doc-review
description: >
  Review a documentation file — or every .md touched by the current diff — for a status header,
  absolute dates, resolving links, one source per fact, one question per file, supersession and
  claims verified against the repo. Reports BLOCK/FLAG/NIT findings with file:line and the rule, in
  /pr-review's grammar. Use when the user says "review this doc", "doc review", "/doc-review", or a PR
  is docs-only. Does NOT review code and does NOT fix unless asked.
---

# Doc review

The repo's documentation standard (`docs/standards/documentation-standard.md`) wins on conflict.
Otherwise these rules apply; cite the rule name in every finding.

1. **Scope:** the named file(s), or every `.md` in `git diff --name-only <default>...HEAD`.
2. **Per file, check:**
   - **Header** — a status line (`Current` / `Draft` / `Superseded`), an `Updated:` date bumped when
     this diff changes the doc, an owner. Missing or stale → BLOCK.
   - **Absolute dates** — FLAG each "currently", "recently", "last week", "soon".
   - **Links** — every relative link and `#anchor` resolves; a dangling one → BLOCK.
   - **One source per fact** — grep 2–3 load-bearing facts (commands, ports, paths, rules) for a
     second authored copy → FLAG with both locations and which should cite which.
   - **One question per file** — a file drifting into a second topic → FLAG, naming where it belongs.
   - **Supersession** — content contradicting a newer decision needs a status flip or a dated
     correction, not silent divergence → BLOCK.
   - **Bloat** — restated rules, history a reader doesn't need, explaining what a link already
     explains → FLAG with the lines to cut. Docs stay lean.
3. **Verify claims against the repo** — a doc naming a script, command, port, flag or path that
   doesn't exist is a BLOCK.
4. **Report** in /pr-review's grammar: a one-line verdict with the tally, then findings by severity,
   each with `file:line`, rule, problem, fix.
