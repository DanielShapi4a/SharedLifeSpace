# SharedLifeSpace

> **Status:** Current · **Updated:** 2026-12-14 · **Owner:** Daniel

Two self-hosted projects for one household, in one repository:

1. **Grocery bot**: a WhatsApp bot for a shared grocery list, in Hebrew and English. It's also the house's
   notifier: other home services send alerts through it (backup reminders, "a device is offline").
2. **Home cloud**: a private replacement for Google Drive and Google Photos. It runs at home, family members
   reach it from anywhere over Tailscale, and it's backed up off-site with no company and no subscription.

> Status: **milestone 0 done** (planning and repo setup). No feature code yet.

## Goal and scope (home cloud)

| Priority | Features |
|---|---|
| **Must** | Automatic photo/video backup from Android and iPhone · import ~100 GB from Google · off-site backup · remote access over Tailscale, no open router ports |
| **Should** | Drive-style files area · separate family accounts · search photos by face, place and content |
| **Later** | AI assistant over files and photos · video streaming to a TV |

## Architecture at a glance

```mermaid
flowchart LR
    subgraph Phones
        A[Android phones]
        I[Sister's iPhone]
    end
    subgraph Home["Home network"]
        PI["Raspberry Pi (1 GB)<br/>grocery bot + notifier"]
        SRV["Home server (8-16 GB, TBD)<br/>Immich · files service · AI · backup job"]
        HDD[("1.5 TB HDD")]
        SRV --- HDD
    end
    subgraph Relative["Relative's home"]
        OLDPI["Old Pi + 500 GB drive<br/>encrypted off-site copy"]
    end
    USB[("Monthly offline USB drive")]
    WA((WhatsApp group))

    A & I -- Tailscale --> SRV
    SRV -- nightly encrypted backup over Tailscale --> OLDPI
    SRV -- monthly, plugged in by hand --> USB
    SRV -- "alerts (HTTP)" --> PI
    PI <--> WA
```

See [docs/architecture.md](docs/architecture.md), [docs/roadmap.md](docs/roadmap.md), and the decision records in
[docs/decisions/](docs/decisions/).

## Repository layout

```
apps/
  grocery-bot/        TypeScript + SQLite WhatsApp bot
    src/domain/       grocery logic, knows nothing about WhatsApp
    src/storage/      SQLite (node:sqlite)
    src/app/          handleMessage: the one path every message takes
    src/messaging/    WhatsApp connection (Baileys) and the notifier endpoint
                      (tests sit next to the code: <name>.test.ts)
  home-cloud/         Docker Compose stack (Immich, files service, backups) — from milestone B1
docs/
  architecture.md
  roadmap.md
  decisions/          one file per architecture decision (ADR)
  style-guide.md      coding rules, with this repo's adaptations at the top
  learning-log/       what was learned at each milestone
```

## Development model

Everything is developed on a laptop first (`localhost`, Docker Compose, sample data only) and then moved to the
production machine with the same compose file and a different `.env`. Real family data never lives in the dev
setup.

## Safety

- Secrets live only in `.env` files, which are git-ignored. `.env.example` lists the names with no values.
- A gitleaks pre-commit hook blocks commits that contain secrets. Enable it once per clone:
  `git config core.hooksPath .githooks`
