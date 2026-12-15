# Research: ways to connect the bot to WhatsApp

> **Status:** Current · **Updated:** 2026-12-15 · **Owner:** Daniel

Feeds [ADR 0002](../decisions/0002-whatsapp-via-baileys.md).

Need: a bot that reads and writes in an existing two-person family group, runs on a 1 GB Raspberry Pi, costs
nothing per month, and is written in TypeScript (ADR 0003).

## The two families of unofficial clients

```mermaid
flowchart LR
    subgraph WS["Talks WhatsApp's protocol directly (WebSocket)"]
        B[Baileys · TypeScript]
        W[whatsmeow · Go]
    end
    subgraph BR["Drives a real browser (headless Chromium)"]
        J[whatsapp-web.js · JS]
        P[WPPConnect / Venom · JS]
    end
    G[WAHA · HTTP server wrapping any of these]
    E[Evolution API · HTTP server on Baileys]
    G -.-> B & W & J
    E -.-> B
```

- **Protocol clients** are light (no browser) but break when WhatsApp changes its protocol.
- **Browser clients** look most like a real WhatsApp Web tab but need ~400 MB RAM for Chromium and break when the
  web page changes.

## Comparison

| Option | Language | RAM (reported) | Groups | Cost | ToS / ban risk | Fit |
|---|---|---|---|---|---|---|
| **Baileys** | TypeScript | ~200 MB | Yes | Free | Unofficial, ban risk | ✅ Matches stack. v7 stable reported Dec 2026; pin a version that includes the CVE-2026-48063 fix |
| **whatsmeow** | Go | Lowest of the group | Yes | Free | Unofficial, ban risk | Strong engine (it's what the mautrix-whatsapp bridge uses), but Go, not TypeScript. No tagged releases; pin commits |
| **whatsapp-web.js** | JavaScript | ~400 MB (Chromium) | Yes | Free | Unofficial, ban risk | Biggest community, but too heavy for the 1 GB Pi |
| **WPPConnect / Venom** | JavaScript | Like whatsapp-web.js | Yes | Free | Unofficial, ban risk | Same weight problem |
| **WAHA** (self-hosted) | Any (HTTP) | Depends on engine | Yes | Free core, paid "Plus" | Same as the engine it wraps | Adds a server between bot and engine; useful later to swap engines without code changes |
| **Evolution API** (self-hosted) | Any (HTTP) | Baileys + PostgreSQL (or MySQL) + Redis (recommended) | Yes | Free; Apache 2.0 with brand-protection conditions | Same as Baileys | Wraps Baileys in a REST API with webhooks; needs a database server, too heavy for the 1 GB Pi. Same role as WAHA, but Baileys only |
| **Meta Cloud API – Groups** | Any (HTTP) | n/a | Only groups the business creates, max 8 people | Paid per recipient | Official, no ban risk | ❌ Needs an Official Business Account; can't join an existing family group; costs money |
| **Paid providers (Twilio etc.)** | Any | n/a | Same limits as Meta | Subscription | Official | ❌ Fails the no-subscription rule |
| **Matrix bridge (mautrix-whatsapp)** | Any (Matrix bot) | Bridge + homeserver | Yes | Free | Unofficial (uses whatsmeow) | Over-engineered for one group: runs a whole chat server |

## Risks shared by every unofficial option

- WhatsApp's Help Center says unofficial clients violate its terms and can lead to bans. Vendor blogs (which sell
  the official API) claim ban waves follow WhatsApp updates; their numbers have no stated method.
- Meta's January 2026 Business API policy bans general-purpose AI chatbots. It targets the official API and
  general AI assistants; a grocery-list bot isn't one, but the policy shows Meta tightening control.
- Mitigation that is in our control: spare number only, one small group, low message volume, no bulk sending,
  no reconnect storms (back off on errors), keep the library updated.

## Conclusion

Baileys stays the pick: it is the only light, free, group-capable option in our language. whatsmeow is the
fallback engine. Because `src/domain` never imports WhatsApp code, switching means rewriting one adapter in
`src/messaging`, or putting WAHA in front of whichever engine survives. Evolution API adds nothing for us:
it runs Baileys underneath, so it shares Baileys' risks and adds a database server to run.

## Sources

- [Unofficial WhatsApp API 2026: Baileys, wwebjs, whatsmeow (Swarmhit)](https://www.swarmhit.com/blog/unofficial-whatsapp-api)
- [whatsapp-web.js vs Baileys vs WAHA (SuperSkope)](https://superskope.com/blog/whatsapp-web-js-vs-baileys)
- [whatsmeow-node comparison](https://nicastelo.github.io/whatsmeow-node/docs/comparison)
- [tulir/whatsmeow on GitHub](https://github.com/tulir/whatsmeow)
- [Baileys v7.0.0-rc10 release notes](https://newreleases.io/project/github/WhiskeySockets/Baileys/release/v7.0.0-rc10)
- [OX Security scan of npm baileys](https://www.ox.security/ox-radar/npm/baileys/)
- [WhatsApp Groups API explained (NaatChat)](https://www.naatchat.com/blog/whatsapp-groups-api-explained)
- [The WhatsApp Groups API: real, with sharp limits (WabaCRM)](https://wabacrm.com/blog/whatsapp-groups-api)
- [Evolution API README (Evolution Foundation)](https://raw.githubusercontent.com/evolution-foundation/evolution-api/main/README.md)
- [Baileys: ban risk vs Cloud API (pipes.bot)](https://www.pipes.bot/blog/baileys-vs-whatsapp-cloud-api-ban)
- [How to avoid getting banned on WhatsApp (checkleaked)](https://whatsapp.checkleaked.cc/blog/avoid-whatsapp-ban)
- [WhatsApp changes its terms to bar general-purpose chatbots (TechCrunch)](https://techcrunch.com/2025/10/18/whatssapp-changes-its-terms-to-bar-general-purpose-chatbots-from-its-platform/)

Most comparison sources are vendor blogs; figures are indicative. Check the GitHub/npm pages before pinning a
version.
