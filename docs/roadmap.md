# Roadmap

> **Status:** Current · **Updated:** 2026-12-15 · **Owner:** Daniel

Two independent tracks. Each milestone ends with working, tested software, a learning-log entry, and Daniel's
approval before the next one starts.

```mermaid
flowchart TB
    M0["M0 · Planning and repo setup ✅"]
    subgraph A["Track A · Grocery bot"]
        A1["A1 · Grocery logic + fake chat<br/>Hebrew/English, SQLite, no WhatsApp"]
        A2["A2 · Live in WhatsApp<br/>Baileys on the spare phone's number"]
        A3["A3 · Runs on the Pi<br/>Docker, auto-restart, logs"]
        A4["A4 · House notifier<br/>authenticated alert endpoint"]
        A1 --> A2 --> A3 --> A4
    end
    subgraph B["Track B · Home cloud"]
        B0["B0 · Hardware and access<br/>buy server, Tailscale, router check"]
        B1["B1 · Photo backup<br/>Immich, phones, import from Google"]
        B2["B2 · Off-site backup + restore test<br/>relative's Pi, monthly USB, alerts via A4"]
        B3["B3 · Files Drive<br/>own service"]
        B4["B4 · AI assistant"]
        B5["B5 · Family accounts + streaming"]
        B0 --> B1 --> B2 --> B3 --> B4 --> B5
    end
    M0 --> A1
    M0 --> B0
    A4 -. alerts .-> B2
```

| Milestone | Done when | Depends on |
|---|---|---|
| **A1** | Tests pass for add/remove/list/clear in Hebrew and English against a fake chat; list persists in SQLite | — |
| **A2** | The real WhatsApp group can manage the list from both phones | Spare phone + SIM |
| **A3** | The bot runs on the Pi in Docker and survives a reboot | Pi model confirmed |
| **A4** | A home service can POST an alert and it arrives in WhatsApp; unauthorized requests are rejected | A3 |
| **B0** | Server bought and on the home network; reachable over Tailscale with no open ports | Hardware decision |
| **B1** | Phones back up automatically; Google Photos export imported; Google One still active | B0 |
| **B2** | Nightly encrypted copy at the relative's home; monthly USB reminder; a full restore tested | B1, A4 |
| **B3** | Upload, browse and share files from phone and laptop | B2 |
| **B4** | Ask questions about your own files and photos | B3, hardware RAM |
| **B5** | Each family member has an account; videos play on the TV | B3 |

Google One is cancelled only after B2's restore test passes.

## Open items

- Home-cloud hardware: decided in [ADR 0010](decisions/0010-home-cloud-server-staged-diy-nas.md) (DIY NAS, built in
  stages). Still open: the size of the existing 1.5 TB drive (2.5" or 3.5"). Needed before B0.
- Exact model of the current Pi (3B / 3B+ / 4). Needed before A3.
- Router admin access check. Needed before B0.
