# Grocery bot

> **Status:** Current · **Updated:** 2026-12-14 · **Owner:** Daniel

WhatsApp grocery list for the family group, in Hebrew and English. Later it also delivers alerts from the home
server (ADR 0007).

## Run the tests

```sh
cd apps/grocery-bot
npm install
npm test            # run once
npm run test:watch  # re-run on every save; handy while writing parseCommand
npm run typecheck
npm run chat        # fake chat: type messages, read the bot's replies (data in ./data/)
```

Needs Node.js 22 or newer (26 recommended).

Code style: [docs/style-guide.md](../../docs/style-guide.md) — read the adaptations table at the top. In short:
arrow functions, long names, tests next to the code, "why" comments only.

## Milestone A1 status

- [x] Project setup (TypeScript, Vitest)
- [x] Command spec: [SPEC.md](SPEC.md)
- [x] Failing tests: [src/domain/command.test.ts](src/domain/command.test.ts)
- [ ] `parseCommand` (Daniel): [src/domain/command.ts](src/domain/command.ts)
- [x] CI: typecheck and tests on every push (`.github/workflows/grocery-bot.yml`)
- [ ] `applyCommand` list logic (Daniel): spec in SPEC.md, tests in [src/domain/groceryList.test.ts](src/domain/groceryList.test.ts)
- [x] Database setup and table creation (`src/storage/database.ts`, ADR 0009)
- [ ] SQLite queries (Daniel): `src/storage/itemStore.ts`, tests in [src/storage/itemStore.test.ts](src/storage/itemStore.test.ts)
- [ ] Reply formatting (Daniel): `src/domain/formatReply.ts`, texts in `replyTexts.ts`, tests in [src/domain/formatReply.test.ts](src/domain/formatReply.test.ts)
- [x] Message handler connecting all four parts (`src/app/handleMessage.ts`); its tests pass once the four tasks are done
- [x] Fake-chat script (`npm run chat`)
