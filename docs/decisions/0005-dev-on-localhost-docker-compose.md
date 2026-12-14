# 0005. Develop on localhost with Docker Compose; same compose file in production

> **Status:** Accepted (2026-12-12) · **Owner:** Daniel

## Context

The production server isn't bought yet, and experimenting directly on it would risk real data.

## Decision

- Every service runs in Docker, described by one Docker Compose file per app.
- Develop on the laptop at `localhost` with sample data only.
- Move to production by running the same compose file with a different `.env`.
- Our own images are built for both `linux/amd64` and `linux/arm64`, so either hardware choice works.

## Consequences

- Work can start before hardware is bought.
- Real family data never touches the dev setup.
- Docker Desktop must be running on the laptop, and ARM builds must be tested once.
