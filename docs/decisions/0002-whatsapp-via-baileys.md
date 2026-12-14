# 0002. WhatsApp via Baileys on a spare phone number

> **Status:** Accepted (2026-12-12) · **Owner:** Daniel

## Context

The family already lives in WhatsApp. Meta's official API doesn't support group chats for normal businesses
(the Groups API is limited to Official Business Accounts). Telegram was offered and rejected.

## Decision

Use Baileys, an unofficial library that connects as a linked WhatsApp device, on a spare phone's number. Never
on a personal number.

## Consequences

- Works in normal groups for free.
- Against WhatsApp's terms, so the number can be banned. The risk is lower for one small private group with
  low volume, but it isn't zero. Losing the spare number must not affect anyone's personal account.
- Baileys can break when WhatsApp changes; keep it updated and keep the logic independent of it.
- The Baileys session folder is a login credential: git-ignored and backed up like a secret.
- Fallback engine, documented only and not built: whatsmeow (Go), possibly behind WAHA. Only if Baileys stops
  working or becomes too risky. See
  [research/whatsapp-connection-options.md](../research/whatsapp-connection-options.md).
