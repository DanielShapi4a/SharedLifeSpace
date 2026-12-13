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

Needs Node.js 20 or newer.

## Milestone A1 status

- [x] Project setup (TypeScript, Vitest)
- [x] Command spec: [SPEC.md](SPEC.md)
- [x] Failing tests: [test/parseCommand.test.ts](test/parseCommand.test.ts)
- [ ] `parseCommand` (Daniel): [src/domain/command.ts](src/domain/command.ts)
- [ ] Grocery list logic (add, remove, list, clear)
- [ ] SQLite storage
- [ ] Fake-chat script to try it by hand
