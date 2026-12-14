# 0007. The grocery bot is the house's notifier

> **Status:** Accepted (2026-12-12) · **Owner:** Daniel

## Context

Home services need a way to reach Daniel (backup reminders, "relative's Pi offline", disk nearly full). Relying
on an outside service for that would bring back the dependency the project avoids.

## Decision

The bot exposes an authenticated endpoint (milestone A4). Home services send it a message; it delivers to
WhatsApp. It's reachable only inside the home network or Tailscale and requires `NOTIFIER_TOKEN`.

## Consequences

- One notification channel for the whole house, owned by us.
- The bot's uptime matters more; A3 must cover auto-restart.
- `messaging/` gets a second input besides WhatsApp; `domain/` is unchanged.
