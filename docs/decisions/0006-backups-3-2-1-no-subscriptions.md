# 0006. Backups: 3-2-1 with no company and no subscription

> **Status:** Accepted (2026-12-12) · **Owner:** Daniel

## Context

The project exists so that no company controls the family's data. A paid cloud backup (e.g. Backblaze B2) was
considered and rejected: it is still a company and a subscription. One copy must still live outside the house
in case of fire, theft or a dead server.

## Decision

Follow the 3-2-1 rule:

1. **Main copy:** home server, 1.5 TB HDD.
2. **Off-site, automatic:** the old Pi with the current 500 GB drive at a relative's home. A nightly encrypted
   backup (restic) over Tailscale; the relative can't read the data.
3. **Offline:** a USB drive plugged in monthly, then unplugged. Protects against ransomware and bugs that corrupt
   online copies.

The server checks backup health and sends reminders and alerts through the bot (ADR 0007). A full restore is
tested every few months. Google One stays active until the first restore test passes.

## Consequences

- Zero running cost; reuses hardware freed by the new server.
- Depends on the relative's internet and power; monitored by daily checks.
- Disaster recovery is slower (bring the drive home), which is acceptable for a rare event.
- 500 GB off-site caps the backed-up data size; revisit when data nears it.
