export { createSimulator, type InvariantResult, type Simulator } from "./core/simulator.js";
export { VirtualClock } from "./core/clock.js";
export { createRng } from "./core/rng.js";
export type { SimEvent } from "./core/event-log.js";
export { Ledger } from "./actors/ledger.js";
export { IdempotencyStore } from "./actors/idempotency-store.js";
export { ledgerBalanced, noDoubleChargeForRef } from "./invariants/ledger.js";
export {
  runIdempotencyScenario,
  CH04_BREAK_IT_CONFIG,
  CH04_FIX_IT_CONFIG,
  type IdempotencyScenarioConfig,
  type IdempotencyScenarioResult,
} from "./scenarios/ch04-idempotency.js";