# 0004. Home cloud: Immich for photos, own code for the rest

> **Status:** Accepted (2026-12-12) · **Owner:** Daniel

## Context

The goal is to replace Google Photos and Google Drive. Immich is a mature, open-source, self-hosted Google
Photos replacement with Android and iOS apps, automatic backup, face/place search and multiple users. Building a
photo app to that level would take months. Immich needs 6–8 GB RAM, so it can't run on the 1 GB Pi.

## Decision

- Adopt Immich, unmodified, for photos and videos.
- Build our own files service (the Drive part), AI assistant and backup job. These are where the learning and
  portfolio value is.
- Buy a server with 8–16 GB RAM (mini PC or Pi 5; choice still open). The current Pi keeps running the bot.

## Consequences

- Photo Musts are covered on day one of B1.
- Immich updates must be followed; pin versions and read release notes before upgrading.
- New hardware is a prerequisite for the home-cloud track.
