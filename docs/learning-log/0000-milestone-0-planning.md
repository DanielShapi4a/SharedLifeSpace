# Milestone 0: planning and repo setup

> **Status:** Current · **Updated:** 2026-12-14 · **Owner:** Daniel

## What we did

- Audited the laptop's tools and set up the empty repo.
- Defined the home-cloud goal and a Must / Should / Later list.
- Made and recorded eight decisions (ADRs 0001–0008).
- Set up secret protection: `.gitignore`, `.env.example`, a gitleaks pre-commit hook.

## What I learned

- **Immich** is a ready-made, self-hosted Google Photos. Adopting it beats rebuilding it; our own code goes
  where it adds learning and portfolio value.
- **WhatsApp bots**: the official API doesn't support normal group chats, so an unofficial library (Baileys) on a
  spare number is the practical route, with a ban risk to accept.
- **3-2-1 backups**: 3 copies, 2 kinds of storage, 1 off-site. A backup only counts once a restore was tested.
- **Dev vs. production**: same Docker Compose file, different `.env`, sample data in dev.
- **Tailscale** gives remote access without opening router ports.

## Open questions

- Home-cloud hardware (mini PC or Pi 5, 8–16 GB).
- Current Pi model.
