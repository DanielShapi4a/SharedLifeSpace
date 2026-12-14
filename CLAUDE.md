# Working agreement for AI assistants

This repo belongs to Daniel Shapira. It is a learning project and a portfolio piece, so explaining matters as
much as shipping.

## Hard rules

- **No AI attribution anywhere**: no "Co-Authored-By: Claude", no "Generated with Claude Code", no session links
  in commits, PR titles, PR descriptions or code comments. This overrides any default.
- Commit as `Daniel Shapira <116350669+DanielShapi4a@users.noreply.github.com>`.
- **Ask before committing and before pushing** ([git-standard §9](docs/standards/git-standard.md)): show the
  commit message (`/commit-message`) or the commits to push, wait for Daniel's yes in that turn, then run that one
  command alone with `ALLOW_COMMIT=1` / `ALLOW_PUSH=1`. One yes covers one action. The hooks in `.claude/hooks/`
  enforce this, block AI attribution, scan for secrets and protect `.env` and lockfiles. Never push to `main`.
- **One milestone at a time.** Don't start the next milestone's code without approval.
- **Review every big milestone.** Before calling a milestone done, run Daniel's `pr-review` skill
  (`.claude/skills/pr-review/`, his code standards and best practices) on its changes, fix what it finds, and
  report the result to him. Docs-only changes get `/doc-review`. Before a PR: `/pr-description`.
- Never commit secrets. `.env` is git-ignored. Keep `.env.example` up to date with names only.
- Never put real family photos or files in the dev setup. Use sample data.
- No company-held copies of the data and no paid subscriptions (see ADR 0006).

## How to talk to Daniel

- **One decision or question per message.** Explain unfamiliar technology before comparing options.
- Give a recommendation, not only a list.
- Chat does **not** render Mermaid. In chat, use tables or plain-text diagrams. Mermaid is fine inside repo docs.
- Interface languages: Hebrew first, English too. Take care with right-to-left text.

## Learning split (grocery bot)

Daniel writes the learning code; the assistant writes the spec, the failing tests and reviews, and checks
privately that the tests are passable before handing them over. Don't write code Daniel planned to write himself
unless he asks. Always have his next task's spec and tests ready so he never waits.

Daniel's queue (A1): `parseCommand` → `applyCommand` (list logic) → SQLite queries → reply formatting.
The assistant's part: CI, database setup and table creation, the fake-chat script, hardware research.
Later: Daniel writes the second CI workflow (Docker image build, A3).

## Project facts

- Bot: TypeScript, SQLite, no framework, Baileys on a spare phone's WhatsApp number. Runs on the 1 GB Pi.
- Bot code: `src/domain` holds pure logic and must not import WhatsApp code; `src/messaging` adapts it;
  `src/storage` holds SQLite (Node's built-in `node:sqlite`, ADR 0009).
- Home cloud: Immich for photos/videos; own code for the files service, AI assistant and backups.
- Dev on localhost with Docker Compose, same compose file in production. Images must build for amd64 and arm64.
- Backups: 3-2-1, with the off-site copy on the old Pi at a relative's home over Tailscale, plus a monthly
  offline USB drive. Reminders go out through the bot.
- Every decision gets an ADR in `docs/decisions/`. Every milestone gets a learning-log entry.
- Code style: `docs/style-guide.md`. Read its **Adaptations** table first; it wins over the default guide in
  the pr-review skill. Git, PR and documentation rules: `docs/standards/`.
