# Architecture

## sim-engine

Discrete-event loop: `VirtualClock` + priority `Scheduler` + append-only `EventLog` + seeded `Rng`.

Scenarios wire **actors** (ledger, API idempotency store, future bank PSP) and register **invariant checkers** that run after the timeline drains.

## apps/course

React SPA. Lessons call into `sim-engine` directly in the browser (no backend required for simulations).

## ui-kit

Presentation-only: invariant pills, event list, simulation controls. No scenario logic.