# Architecture

## sim-engine

Discrete-event loop: `VirtualClock` + priority `Scheduler` + append-only `EventLog` + seeded `Rng`.

Scenarios wire actors such as the naive wallet, ledger, idempotency store, and Acme Bank. Each scenario declares guards, a topology, and invariant checkers. `runScenario` returns a trace of frames with balances, events, and the first invariant violation.

The same seed and the same guards produce the same trace.

## apps/course

React SPA. Lesson steps live in `apps/course/src/lessons/catalog.ts`. Simulated steps call `sim-engine` in the browser. Chapters without a simulator play a scripted workflow and, on the last step, a hands-on lab.

Routes are `/:locale` and `/:locale/chapters/:slug/:step`, with `en` and `vi`.

## ui-kit

Presentation-only: system diagram, money board, invariant tiles, question cards, timeline, and lab panels. Scenario logic stays in `sim-engine`.
