# 0008. Remote access through Tailscale, no open router ports

> **Status:** Accepted (2026-12-12) · **Owner:** Daniel

## Context

Family members need the home cloud away from home. Opening router ports exposes the server to the internet.

## Decision

All remote access, including the off-site backup link, goes through Tailscale. No ports are opened on the router.

## Consequences

- Each family device installs the Tailscale app once.
- Tailscale's coordination service is a third party, but it doesn't see or store the data (traffic is
  end-to-end encrypted), and its free tier covers a household. Headscale (self-hosted) is the exit if needed.
