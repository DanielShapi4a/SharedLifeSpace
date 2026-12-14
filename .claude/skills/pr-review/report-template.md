# Review report — template

Full and re-review depth use the full form; quick depth may use the compact form. Keep the order and
write *none* for an empty section. One entry per fix: consolidate a shared root cause, never two
separate fixes. Worst first.

## Full form

```
# PR review — <branch> @ <sha> (full | re-review since <sha>)

## Review summary
- **Scope:** <base>...<target> (merge-base <sha>); master drift; uncommitted changes left out.
- **Intended behavior:** <one or two lines, from the ticket, plan and decisions>.
- **Checklist:** items run <list>; skipped <list> — <why>.
- **Verdict:** Changes requested | Approve with non-blocking observations | Approve
- **Why:** <one or two lines>.

## Findings
### <P0–P3 | Info | BLOCK | FLAG> — <concise title>
- **Location:** `path:line`
- **Problem:** what the code does now.
- **Consequence:** the inputs or sequence → the wrong behavior, and who sees it; or the concrete
  maintenance cost.
- **Introduced by:** the `+` or `-` line, or the commit.
- **Severity:** why this level.
- **Fix:** the smallest correction; the test that fails without it.
- **Verification:** how it was confirmed (test, probe, planted bug, grep) — or what is outstanding.

Conventions may use one bullet each when the rule says it all:
- 🔴 **BLOCK** / 🟡 **FLAG** · `path:line` · §N — **Problem:** … **Consequence:** … **Introduced by:** …
  **Fix:** …

## Unverified risks
- <risk> — evidence missing: <what would confirm it>.

## Notes
- Pre-existing issues, each labelled `pre-existing`.

## Re-review — earlier findings            (re-review depth only)
| Finding | Fixed? | Proof — the test that fails when the fix is reverted |

## Testing and verification
| Command or probe | Outcome |
- Not run, and why: <build, e2e, runtime, PR body…>.

## Completion gate
<the table from SKILL.md, every row ✅ / N/A + reason / ⚠️ + reason>

## Final assessment
What blocks merging, what further validation is needed.
```

If nothing is found, say what was examined and what limits confidence — never manufacture findings.

## Compact form — quick depth

```
# PR review — <branch or commit> (quick)
**Verdict:** ❌ NOT READY — 2 BLOCK · 5 FLAG · 1 NIT across 6 files.   (✅ READY: clean / NITs only)
**Checklist:** items <list>.

## Pass B
- 🟡 **FLAG** · B1 scope · `path:line` — **Problem:** … **Consequence:** … **Introduced by:** … **Fix:** …

## `path/to/file.tsx`
- 🔴 **BLOCK** · L156–L285 · §2 function > 50 — `<Component>` 130 lines. **Consequence:** … **Introduced by:** … **Fix:** …

## Formatting (NIT)
    npx prettier --write "<path>"

## Notes
- `pre-existing` items.
```
