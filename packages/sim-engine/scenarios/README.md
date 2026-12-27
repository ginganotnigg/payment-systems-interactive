# Scenarios

Scenario source lives in `packages/sim-engine/src/scenarios/`. Each simulated chapter exports a `run*Scenario(config)` function and is registered in `registry.ts`. The course plays those traces through `getScenario` / `runScenario`.

| File | Chapter |
|------|---------|
| `ch00-naive-transfer.ts` | 0 — Why payments are hard |
| `ch04-idempotency.ts` | 4 — Paying twice by accident |
| `ch05-concurrency.ts` | 5 — Two payments at once |
| `ch06-outbox.ts` | 6 — Telling the next system |
| `ch07-bank-timeout.ts` | 7 — When the bank goes quiet |
| `ch08-reconciliation.ts` | 8 — Checking the bank statement (puzzle data) |
| `ch09-settlement.ts` | 9 — Fees and refunds |
| `ch10-fraud.ts` | 10 — Stolen-card bursts |
| `ch12-chaos.ts` | 12 — Everything at once |

Chapters 1, 2, 3, and 11 use course-side labs and scripted scenes. They do not have a discrete-event scenario in this folder.
