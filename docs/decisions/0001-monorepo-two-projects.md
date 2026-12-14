# 0001. One repository, two projects

> **Status:** Accepted (2026-12-12) · **Owner:** Daniel

## Context

The grocery bot and the home cloud are separate products, but they share a household, a deployment style
(Docker), docs, and a portfolio story. The bot also becomes the home cloud's notifier (ADR 0007).

## Decision

Keep both in one repository under `apps/`, with shared `docs/`.

## Consequences

- One place to read the whole story; shared conventions and tooling.
- Each app keeps its own dependencies and can be built and deployed on its own.
