# Payment Systems, Interactive — Implementation Plan

## Goals

- **P0 deliverable (this repo bootstrap):** Monorepo, `sim-engine` core, minimal `ui-kit`, course shell, **Chapter 4 (Idempotency)** runnable end-to-end with Break it / Fix it on a fixed seed.
- **P1 MVP:** Chapters 0, 2, 4, 7 deployed to Vercel with README GIFs.

## Architecture overview

```mermaid
flowchart LR
  subgraph apps
    Course[apps/course MDX + React]
  end
  subgraph packages
    UI[ui-kit]
    Sim[sim-engine]
  end
  Course --> UI
  Course --> Sim
  UI --> Sim
```

**Dependency rule:** `sim-engine` has zero React/DOM deps. All lesson logic and invariants live there; UI only renders state and sends commands.

## Phase 0 — Foundation (week 1–2)

| Task | Owner / notes | Done when |
|------|----------------|-----------|
| Monorepo: pnpm workspaces, shared TS, Vitest, ESLint | Root `package.json`, `pnpm-workspace.yaml` | `pnpm install && pnpm test && pnpm build` green |
| `sim-engine` core | `clock`, `scheduler`, `rng`, `event-log` | Unit tests for determinism (same seed → same event order) |
| Invariants framework | Register checkers; expose `violations[]` with timestamp | Idempotency chapter uses `noDoubleCharge` |
| `ui-kit` v0 | `InvariantBar`, `SimulationControls`, `EventTimeline` (read-only list first) | Course page composes without duplicating styles |
| Course app shell | Vite + React + TS, routing `/en/chapters/:id`, MDX loader (or TSX lessons for P0) | `/en/chapters/04-idempotency` loads sim |
| CI | GitHub Actions: install, lint, test, build | PR checks pass |

### sim-engine core API (stable surface)

- `createSimulator({ seed, clock })` → `Simulator`
- `sim.schedule(at, handler, meta?)` / `sim.runUntil(endTime | idle)`
- `sim.inject(fault)` — network, crash hooks (stubs in P0; full in P1)
- `sim.getEventLog()` — `{ time, type, payload }[]`
- `sim.checkInvariants()` — `{ name, ok, message, at }[]`
- Scenarios: `runIdempotencyScenario(config): ScenarioResult`

### Chapter 4 scenario (MVP behavior)

1. **Actors:** `Client` (retries on timeout), `ApiServer` (optional idempotency store), `Ledger` (append-only entries).
2. **Config:** `idempotencyEnabled`, `clientRetries`, `networkDuplicate`, `seed`.
3. **Break it:** idempotency off + flaky client → invariant `noDoubleCharge` fails; counter `duplicateDebits` > 0.
4. **Fix it:** same seed, idempotency on → invariant green; stored response replayed on duplicate key.

## Phase 1 — MVP launch (week 3–4)

| Chapter | Sim scenario | UI |
|---------|--------------|-----|
| 0 — Why payments are hard | Naive transfer + double-click | Simple ledger + invariant bar |
| 2 — Double-entry ledger | `LedgerExplorer` | Journal form + balance from history |
| 4 — Idempotency | `ch04-idempotency` | Fault panel + retry storm |
| 7 — Bank / PSP | `BankPSP` timeout + webhook duplicate | Latency sliders + unknown state UI |

- MDX content under `content/en/` with frontmatter (`title`, `chapter`, `simScenario`).
- Property tests: `fast-check` — random retry sequences with idempotency on → ledger balanced.
- Deploy `apps/course` on Vercel; root README with 10s GIF (Idempotency).

## Phase 2 — Expansion (week 5–10)

- Ch 1: money representation lab (float vs minor units).
- Ch 3: clickable state machine.
- Ch 5: concurrency timeline (`SELECT FOR UPDATE` vs optimistic).
- Ch 6: outbox + crash between DB commit and publish.
- Ch 8: reconciliation game.

## Phase 3 — Complete (week 11–14)

- [x] Ch 9–12, Chaos Mode (multi-fault), routes `/vi` + chapter copy i18n, `content/vi/` MDX stubs.

## Phase 4 — Community

- Contributor guide for new scenarios (`packages/sim-engine/scenarios/README.md`).
- Optional: in-browser user solutions (sandboxed) — design spike only until P3 stable.

## Package layout

```
payment-systems-interactive/
  apps/course/
  packages/sim-engine/
    src/core/
    src/actors/
    src/faults/
    src/invariants/
    src/scenarios/
  packages/ui-kit/
  content/en/  content/vi/
  docs/
```

## Testing strategy

| Layer | Tool | Examples |
|-------|------|----------|
| sim-engine unit | Vitest | Scheduler ordering, RNG seed |
| Properties | fast-check | Idempotency + random retries |
| UI | Vitest + Testing Library | Invariant bar turns red on violation |
| E2E (P1) | Playwright optional | One golden path ch04 |

## i18n

- P0/P1: English UI strings in `apps/course/src/i18n/en.ts`.
- P3: mirror routes `/vi/...`, content in `content/vi/`.

## Risks & mitigations

| Risk | Mitigation |
|------|------------|
| Sim too coupled to UI | Strict package boundary; scenarios return JSON-serializable snapshots |
| Non-deterministic tests | Always seed RNG; no `Date.now()` in engine |
| Scope creep on ui-kit | Only build widgets needed by next chapter |

## Definition of done — bootstrap (current milestone)

- [x] Implementation plan (this doc)
- [ ] `pnpm test` passes in `sim-engine` including ch04 scenario tests
- [ ] Course dev server shows Chapter 4 with toggle idempotency and replay same seed
- [ ] README with quick start

## Next actions after bootstrap

1. Add turbo pipeline and shared eslint config.
2. Wire MDX for chapter template (Hook → Sim → Break/Fix → Quiz).
3. Implement Chapter 0 naive transfer on shared ledger actor.
4. Record GIF for README.