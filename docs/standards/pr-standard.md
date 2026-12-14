# PR standard

> **Status:** Current · **Updated:** 2026-12-14 · **Owner:** Daniel

The PR template (`.claude/skills/pr-description/template.md` until `.github/pull_request_template.md` exists) is the enforced shape; this
page holds the rules the template can't carry.

## 1. Title

`Area - Description In Title Case` — the Area vocabulary of commit subjects
([git-standard §1](git-standard.md)), with the description Title-Cased (commit subjects stay plain
imperative). Multi-part work: `Area - … #2/5`. Spell-check it before merging.

## 2. Body

Every template section is required (Screenshots only for visual changes):

- **What & why** — for fixes, the observed behavior *and the root cause*; for features, what it adds
  and for whom.
- **Check it out** — where to start reading, in review order.
- **Run & verify** — the exact commands and their results; which test suites ran; the build result.
  A reviewer must be able to verify from the body alone.
- **Docs** — the [Definition of Complete](documentation-standard.md#4-definition-of-complete) box,
  ticked honestly. "Nothing invalidated" is a valid answer; an unticked box is not.
- **Screenshots** — before/after for UI changes.

Under 3,800 characters. One line per point — never hard-wrap a sentence. No AI attribution footer.

## 3. Work item — required

Every PR links its work item: the milestone in [roadmap.md](../roadmap.md) (e.g. `A1`) and, when one exists, a GitHub issue.

## 4. Scope

One deliverable per PR. A very large PR is legitimate only for integration, infra or dependency
work, and its title says so. No drive-by fixes: an unrelated bug found on the way gets its own PR.

## 5. Merge

**Not decided yet**: merge-commit or squash is chosen at the first PR and recorded here. Tick **delete source branch**. Stacked PRs complete root-first, so
each lands on `main` as its own reviewed merge.

## 6. Before opening — the gate

1. Relevant tests and the build green.
2. Every doc the change invalidates updated in this PR.
3. `/pr-review` — full depth for any code change.

## 7. Review bar

The reviewer verifies from the body and runs it when in doubt; the author can explain every line —
"the AI wrote it" changes nothing about ownership. Review comments that change code produce commits
per [git-standard §4](git-standard.md).
