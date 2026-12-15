# 0010. Home-cloud server: a compact DIY NAS, built in stages

> **Status:** Accepted (2026-12-15) · **Owner:** Daniel

## Context

The home cloud (ADR 0004) needs its own server. Daniel's requirements:

- The AI assistant runs on the server, not on the desktop PC.
- The AI only needs basic skills: photo search by description, finding files, light help organising.
- Storage grows from 1.5 TB to 4 TB and 8 TB, and a dying drive is easy to replace.
- A middle price, and RAM that can be upgraded.

The options are compared in [research/home-cloud-hardware.md](../research/home-cloud-hardware.md): a used
business tower, a ready-made 4-bay NAS, a compact DIY NAS and a mini PC with a USB drive box. A cheaper
start was also compared: a used mini PC first, or the DIY NAS built in stages.

## Decision

Build a compact DIY NAS (option C) in stages (Path 2).

| Stage | Parts |
|---|---|
| Now | NAS case with 4+ bays, mini-ITX board (Intel 12th–14th gen socket), an i3, 1 × 16 GB DDR5, the existing 1.5 TB drive |
| Later, as needed | A second identical 16 GB stick · drives in the empty bays, mirrored · an i5 on the same board · a GPU in the PCIe slot |

The OS is plain Ubuntu or Debian with Docker (not ZimaOS), running the same compose file as dev (ADR 0005).

## Consequences

- Every part is standard and stays: upgrades add parts and replace a dead one alone, nothing is thrown away.
- The highest price today of the cheap-start paths, but the lowest over time.
- Until the second RAM stick, memory is single-channel: Immich Smart Search runs fine, chat models are slow.
- Daniel assembles it himself. Before buying: check the board's SATA ports, two DDR5 slots, 2.5 GbE, the
  case's PSU and GPU clearance, and prices in Israel.
- Still open: the drive size (2.5" or 3.5") of the existing 1.5 TB drive.
