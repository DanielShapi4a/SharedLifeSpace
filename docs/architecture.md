# Architecture

> **Status:** Current · **Updated:** 2026-12-14 · **Owner:** Daniel

## Grocery bot

The core logic doesn't know WhatsApp exists. That keeps it testable with a fake chat (A1) and lets the same code
serve WhatsApp (A2) and the notifier (A4).

```mermaid
flowchart LR
    WA((WhatsApp)) <--> BAI["messaging/whatsapp<br/>(Baileys)"]
    FAKE["fakeChat.ts"] <--> APP
    BAI <--> APP["app/handleMessage"]
    APP <--> CORE["domain/<br/>parseCommand → applyCommand → formatReply"]
    APP <--> DB[("storage/ · SQLite")]
    HOME["Home services"] -- "POST /notify + token" --> NOTI["messaging/notifier"]
    NOTI --> BAI
```

- **`domain/`**: parses messages ("הוסף חלב", "add milk"), updates the list, builds replies. Pure functions and a
  small storage interface.
- **`messaging/`**: adapters. WhatsApp in and out via Baileys; later an HTTP endpoint for alerts, reachable only
  inside the home network or Tailscale, protected by `NOTIFIER_TOKEN`.
- **Storage**: one SQLite file. Backing up the bot means copying it.

## Home cloud

```mermaid
flowchart TB
    subgraph Server["Home server · Docker Compose"]
        IMM["Immich<br/>(server, ML, Postgres, Redis)"]
        FILES["files service (own code)"]
        AI["AI assistant (own code, later)"]
        BK["backup job (restic)"]
    end
    HDD[("HDD · DATA_ROOT")]
    IMM & FILES --> HDD
    BK -- reads --> HDD
    BK -- "nightly, encrypted, Tailscale" --> OFF["Relative's Pi + 500 GB"]
    BK -- "monthly, by hand" --> USB[("Offline USB")]
    BK -- "status / reminders" --> BOT["Grocery bot notifier"]
    PHONES["Phones and laptops"] -- Tailscale --> IMM & FILES
```

## Environments

| | Dev | Production |
|---|---|---|
| Machine | Laptop (Windows, Docker Desktop) | Home server; Pi for the bot |
| Address | `localhost` | Tailscale names only |
| Data | Sample photos and files | Real family data |
| Config | `.env` (dev values) | `.env` (production values) |
| Compose file | Same | Same |
