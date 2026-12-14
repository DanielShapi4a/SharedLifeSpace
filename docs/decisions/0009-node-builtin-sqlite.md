# 0009. Use Node's built-in SQLite (`node:sqlite`)

> **Status:** Accepted (2026-12-14) · **Owner:** Daniel

## Context

ADR 0003 chose SQLite. Node code needs a library to talk to it. The bot runs in Docker on a Raspberry Pi (ARM).

| | `node:sqlite` (built in) | better-sqlite3 |
|---|---|---|
| Install | Nothing | Native add-on compiled per platform |
| Maturity | Newer; Node 22 prints an "experimental" warning | Mature, widely used |
| ARM / Docker | Nothing to compile | Needs a prebuilt ARM binary or build tools in the image |

## Decision

Use `node:sqlite` (`DatabaseSync`). Run Node 26 in production.

## Consequences

- Zero runtime dependencies for storage; the simplest Docker image for the Pi.
- The API may still change between Node versions; pin the Node version in the Docker image.
- All SQL lives in `src/storage`. Switching to better-sqlite3 later touches only that folder; the SQL stays.
