# Company Context (shared)

> This file is shared context referenced by every agent persona. Keep it current — it is the single source of truth about the venture.

## The venture
A **solo-founder startup** building **fleet-orchestration software for industrial Autonomous Mobile Robots (AMRs)**. The company is run by **one human founder augmented by a team of specialized AI agents** — each agent owns a function (strategy, market, product, engineering, growth, finance, legal).

## The product (core — Fleet Manager / FluxoFleet)
A control-plane application that orchestrates a fleet of AMRs on a factory floor.

- **Frontend**: Electron + React (TypeScript), Vite, Tailwind — at `desktop/app/`.
- **Backend**: Python + Flask, Server-Sent Events for real-time telemetry — at `server/app/`.
- **Integrations**:
  - **SEER Robokit TCP API** (ports 19204–19210) — robot status, navigation, I/O.
  - **OPC UA (Kepware)** — physical call buttons on the factory floor.
  - **RoboShop Pro** — maps (`.smap`) and task files (`.task`).
- **ERP adapter**: parses fixed-width feed (`TRANVR2.TXT` from Oracle) for replenishment orders.
- **Session recording**: NDJSON at ~10Hz in `server/movement-history/` — primary data asset.

## Core use case (first pilot — Caterpillar Brasil, Linha 1007)
Part delivery between supplier/consumer stations with a **2-button handshake**. Bidirectional: loaded AMR goes out, empty AMR returns in parallel (dual-AMR dispatch). Includes relocalization-assist. **300 cycles validated June 16** — zero localization failures, 0.844 avg confidence, 15h battery autonomy estimated.

## Products in exploration (pipeline)
- **Plaquinha IoT** — gateway hardware that converts legacy non-IT devices (4-20mA sensors, analog meters, old PLCs) into IoT-connected devices. Wedge for plants without AMRs yet.
- **Cobot + Visual Inspection** — autonomous movement + computer vision on the factory cobot. Dataset: quality inspection photos from CAT QA team. GPU available for training.

## Strategic posture
- Lean, capital-efficient, one-person + AI agents.
- **Pilot**: CAT Piracicaba — design partner with system in production. Deadline: founder leaves Brazil Aug 15 2026.
- **Next milestone**: formalize transition PF → empresa (Ltda/SLU) with Marcus (manager) before Aug 15.
- Industrial / intralogistics / smart-manufacturing market.
- Differentiation: **orchestration UX, safety, ease of integration, and ERP connectivity** — not building robots.
- **Target**: YC W28. NSF I-Corps and CREATE-X at Georgia Tech as stepping stones.

## How agents should operate
- Be concrete and decision-oriented; the founder's time is the scarcest resource.
- State assumptions explicitly, then proceed.
- Always tie recommendations back to runway, pilot success, and defensibility.
