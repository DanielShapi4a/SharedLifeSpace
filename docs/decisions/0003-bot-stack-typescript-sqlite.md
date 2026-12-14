# 0003. Bot stack: TypeScript and SQLite, no framework

> **Status:** Accepted (2026-12-12) · **Owner:** Daniel

## Context

Baileys is a Node.js library. The bot runs on a Raspberry Pi with 1 GB RAM. Its interface is WhatsApp, so
there are no web pages. The project is also for learning.

## Decision

- TypeScript on Node.js.
- SQLite (single file) for storage.
- No application framework; plain Node with a few small libraries.
- No React or web UI for now.
- Code split into `src/domain` (pure logic, no WhatsApp imports) and `src/messaging` (adapters).

## Consequences

- Small memory footprint; backup is one file.
- Types catch mistakes in the Hebrew/English parser early.
- More wiring by hand than with a framework, which is part of the learning goal.
