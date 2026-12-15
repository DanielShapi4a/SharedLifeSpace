# Research: home-cloud server hardware (long term, with the AI assistant)

> **Status:** Current · **Updated:** 2026-12-15 · **Owner:** Daniel

Feeds milestone B0. **Decision:** Path 2, build option C in stages. Recorded in
[ADR 0010](../decisions/0010-home-cloud-server-staged-diy-nas.md).

## Requirements (Daniel, 2026-12-15)

| Need | Detail |
|---|---|
| **AI inside the server** | Must not depend on the desktop PC being on |
| **AI scope: basic** | Find photos by description, find files, light help organising. No big models |
| **Storage that grows** | Start at 1.5 TB, later 4 TB and 8 TB; replace a dying drive easily |
| **Golden middle on price** | No rack, no premium AI box; working, sensible hardware |
| **RAM upgradeable** | Add RAM later instead of replacing the machine |

## What "basic AI" really needs

- **Photo search by description is built into Immich** (Smart Search, a CLIP model). Type "kids at the
  beach" and it finds them. It runs on a CPU; the first indexing of ~100 GB takes hours, then it's instant.
  Intel iGPU acceleration (OpenVINO) exists but is experimental and gains vary, so a decent CPU matters more.
- **File search and "where is…"** is the same idea for documents: a small embedding model plus a 3–4B
  language model for answers. A 3B model runs at usable speed on a modern Intel iGPU/CPU; an 8B model works
  but slowly, especially on DDR4. **32 GB DDR5 is the comfortable target.**
- **No GPU is needed day one.** A PCIe slot keeps the option to add one inside the server later.

## What "storage that grows" really needs

- **Internal 3.5" bays (ideally 4)**, standard SATA, easy to reach. Then: start with the 1.5 TB drive, add
  2 × 4 TB or 2 × 8 TB as a **mirror** (two copies, survives one drive dying), and the old drive becomes the
  monthly offline backup (ADR 0006).
- NAS drives are ~$170–195 for 4 TB and ~$260–340 for 8 TB in 2026 (CMR only: WD Red Plus, Seagate
  IronWolf). Each 3.5" drive idles at ~4 W.

## Options

| | **A. Used business tower** (Dell OptiPlex 7010 Tower, Lenovo M70t/M90t, 12th–13th gen i5) | **B. Ready-made 4-bay NAS** (UGREEN DXP4800 Plus) | **C. Compact DIY NAS server** (Jonsbo N3/N4 case, Intel i3/i5 12th–14th gen, mini-ITX) | **D. Mini PC + USB drive box** (earlier pick) |
|---|---|---|---|---|
| Price, no drives | ~$445–450 used (i5-13400/13500, 16 GB) | ~$630–700 (8 GB) | ~$750–950 with 32 GB DDR5 (estimate from parts) | ~$690–920 with 32 GB |
| Drive bays | Usually 1–2 × 3.5" (check per model) | **4 hot-swap** + 2 NVMe | **4–8** + NVMe | None inside; USB box |
| RAM | 2–4 slots, upgradeable | 8 GB, upgradeable to 64 GB | 2 slots, up to 64–96 GB | Up to 64–96 GB |
| CPU for AI / Immich | Strong (i5-13x00, UHD 770) | Weak-ish (Pentium 8505, 5 cores) | Strong (i3/i5, UHD 730/770) | Strong (Ryzen 8845HS, 780M) |
| GPU later, inside | ✅ PCIe slot (size limits; proprietary PSU) | ❌ | ✅ PCIe slot (check card size per case) | Only external (OCuLink) |
| Parts replaceable | Partly (proprietary PSU/board) | No (one company's box) | **Yes, all standard parts** | No |
| Idle power, no drives | ~15–25 W (estimate) | Low (not measured in sources) | ~20–30 W (i3-12100 class) | Low |
| Effort | Plug in | Plug in, replace its OS with Linux | **Assemble it yourself** | Plug in |

## Recommendation

**Option C: a compact DIY NAS server.** A small NAS case with 4+ bays, an Intel 12th–14th gen i3/i5 on a
mini-ITX board, and 32 GB DDR5.

- It's the only option that hits **every** requirement: AI inside, drive bays to grow 1.5 → 4 → 8 TB with a
  mirror, upgradeable RAM, a PCIe slot for a GPU someday, and standard parts so any dead piece is replaced alone.
- The Intel iGPU handles phone-video conversion (Quick Sync), Immich's Smart Search, and small AI models.
- Building it fits a learning project, and "I built and run my family's home cloud" is a strong interview story.

**Runner-up: B (UGREEN 4-bay)** if you'd rather not assemble anything: 4 bays and 64 GB RAM headroom, but a
weaker CPU, no GPU path and one company's hardware. **A** is the budget pick if a model with 2+ bays turns
up cheap locally. **D** doesn't meet the storage wish.

## Starting cheaper, upgrading later

Moving the home cloud to another machine is cheap by design (ADR 0005): copy the data folder, copy the
compose file and `.env`, run `docker compose up`. So a cheaper start costs little later.

| | **Path 1: start tiny, move later** | **Path 2: build C in stages** |
|---|---|---|
| Now | Used business mini PC (i5-8500T, 16 GB, ~$225–275) + a USB drive enclosure for the 1.5 TB drive | Option C's case, mini-ITX board and an **i3** (12100/14100) with **1 × 16 GB** DDR5 (~$500–650, estimate) |
| Upgrade | Build option C when bigger drives are needed; move the data over | Add a 2nd identical 16 GB stick (dual-channel, AI faster) · add drives into the empty bays · swap the i3 for an i5 on the same board · add a GPU in the slot |
| What's left over | The mini PC gets a second job: the **off-site backup box** at the relative's home (stronger than the 1 GB Pi), or a spare | Nothing: every part stays |
| Total over time | Lower now, higher overall (two machines) | Higher now, **lowest overall** |
| Trade-offs now | Drives over USB, CPU-only AI (Smart Search fine, chat models slow) | Single-channel RAM until the 2nd stick (small models only) |

**Pick Path 2** if an upgrade is likely (the 4–8 TB plan says it is): nothing gets thrown away. **Pick Path 1**
if the lowest price today matters most, or to try the whole setup before committing to a build.

## Before buying (option C)

- Pick case and board together: 4+ SATA ports (or an M.2-to-SATA adapter), 2 × DDR5 slots, 2.5 GbE.
- 32 GB as 2 × 16 GB (dual-channel matters for AI speed).
- Check the case's PSU (some include an SFX unit) and GPU clearance.
- Check Israeli prices (KSP, Ivory, Zap); RAM is inflated in 2026, so compare kits.

## Sources

- [Immich ML hardware acceleration](https://docs.immich.app/features/ml-hardware-acceleration)
- [Immich searching](https://docs.immich.app/features/searching)
- [Does Immich need a GPU?](https://www.popularai.org/p/does-immich-need-gpu)
- [Intel: run LLMs on Intel GPUs with llama.cpp](https://www.intel.com/content/www/us/en/developer/articles/technical/run-llms-on-gpus-using-llama-cpp.html)
- [Gemma 4 E2B on an Intel iGPU](https://www.neura.market/directories/midjourney/blog/devto-5170993)
- [Brian Moses: DIY NAS 2026 edition](https://blog.briancmoses.com/2025/11/diy-nas-2026-edition.html)
- [Hacker News discussion on DIY NAS 2026 power](https://news.ycombinator.com/item?id=46065034)
- [DIY NAS build guide for self-hosting](https://selfhosting.sh/hardware/diy-nas-build/)
- [Jonsbo N3 on Newegg](https://www.newegg.com/black-jonsbo-n3-mini-itx/p/2AM-006A-000E1)
- [NAS Compares: DIY parts thread](https://ask.nascompares.com/showthread.php?pid=16852)
- [TechPowerUp: UGREEN DXP4800 Plus review](https://www.techpowerup.com/review/ugreen-nasync-dxp4800-plus/14.html)
- [XDA: UGREEN DXP4800 Plus review](https://www.xda-developers.com/ugreen-dxp4800-plus-review/)
- [eBay: Dell OptiPlex 7010 towers](https://www.ebay.com/b/Dell-OptiPlex-7010-Towers/179/bn_90002194)
- [Best NAS hard drives 2026](https://computingforgeeks.com/best-nas-hard-drives/)
- [TechRadar: WD Red Plus 4 TB review](https://techradar.com/pro/wd-red-plus-4tb-internal-nas-hdd-review)

Most figures come from blogs, retailer listings and forum posts; treat prices and power as indicative and
check local listings.
