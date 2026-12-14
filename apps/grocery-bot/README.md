# Grocery bot

WhatsApp grocery list for the family group, in Hebrew and English. Later it also delivers alerts from the home
server (ADR 0007).

## Run the tests

```sh
cd apps/grocery-bot
npm install
npm test            # run once
npm run test:watch  # re-run on every save; handy while writing parseCommand
npm run typecheck
```

Needs Node.js 22 or newer (26 recommended).

## Milestone A1 status

- [x] Project setup (TypeScript, Vitest)
- [x] Command spec: [SPEC.md](SPEC.md)
- [x] Failing tests: [test/parseCommand.test.ts](test/parseCommand.test.ts)
- [ ] `parseCommand` (Daniel): [src/domain/command.ts](src/domain/command.ts)
- [x] CI: typecheck and tests on every push (`.github/workflows/grocery-bot.yml`)
- [ ] `applyCommand` list logic (Daniel): spec in SPEC.md, tests in [test/groceryList.test.ts](test/groceryList.test.ts)
- [x] Database setup and table creation (`src/storage/db.ts`, ADR 0009)
- [ ] SQLite queries (Daniel): `src/storage/itemStore.ts`, tests in [test/itemStore.test.ts](test/itemStore.test.ts)
- [ ] Fake-chat script to try it by hand
