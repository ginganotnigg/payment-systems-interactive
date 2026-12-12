import { Ledger } from "../actors/ledger.js";
import { IdempotencyStore } from "../actors/idempotency-store.js";
import { createSimulator } from "../core/simulator.js";
import { ledgerBalanced, noDoubleChargeForRef } from "../invariants/ledger.js";
import type { SimEvent } from "../core/event-log.js";
import type { InvariantResult } from "../core/simulator.js";

export interface IdempotencyScenarioConfig {
  seed: number;
  idempotencyEnabled: boolean;
  amountMinor: number;
  clientAttempts: number;
  retryDelayMs: number;
  /** Fires two requests at t=0 with no locking (break-it race). */
  concurrentDuplicates: boolean;
}

export interface IdempotencyScenarioResult {
  seed: number;
  config: IdempotencyScenarioConfig;
  events: SimEvent[];
  invariants: InvariantResult[];
  metrics: {
    chargeCount: number;
    idempotencyHits: number;
    clientAccountBalance: number;
  };
}

const PAYMENT_REF = "pay-charge-1";
const IDEMPOTENCY_KEY = "idem-key-abc";

export async function runIdempotencyScenario(
  config: IdempotencyScenarioConfig,
): Promise<IdempotencyScenarioResult> {
  const sim = createSimulator({ seed: config.seed });
  const ledger = new Ledger(sim.log);
  const idem = new IdempotencyStore(sim.log);

  sim.state.set("ledger", ledger);
  sim.state.set("metrics", { chargeCount: 0, idempotencyHits: 0 });

  sim.registerInvariant(ledgerBalanced);
  sim.registerInvariant(noDoubleChargeForRef(PAYMENT_REF));

  const CLIENT = "client-wallet";
  const MERCHANT = "merchant";
  const SYSTEM = "system-float";
  ledger.postTransfer(SYSTEM, CLIENT, 10_000, "initial-float", 0);

  sim.log.append(
    {
      type: "scenario.start",
      message: "Chapter 4: Idempotency scenario",
      payload: { ...config },
    },
    0,
  );

  let processing = false;
  const waitQueue: Array<() => void> = [];

  const acquireLock = async (): Promise<() => void> => {
    if (!config.idempotencyEnabled) {
      return () => {};
    }
    while (processing) {
      await new Promise<void>((resolve) => waitQueue.push(resolve));
    }
    processing = true;
    return () => {
      processing = false;
      const next = waitQueue.shift();
      if (next) next();
    };
  };

  const chargeOnce = (): void => {
    const m = sim.state.get("metrics") as { chargeCount: number };
    m.chargeCount += 1;
    ledger.postTransfer(CLIENT, MERCHANT, config.amountMinor, PAYMENT_REF, sim.clock.now);
  };

  const processPayment = async (attempt: number): Promise<void> => {
    const at = sim.clock.now;
    sim.log.append(
      {
        type: "http.request",
        actor: "Client",
        message: `POST /payments (attempt ${attempt}, key=${IDEMPOTENCY_KEY})`,
        payload: { attempt, key: IDEMPOTENCY_KEY },
      },
      at,
    );

    if (config.idempotencyEnabled) {
      const cached = idem.get(IDEMPOTENCY_KEY);
      if (cached) {
        idem.recordHit(IDEMPOTENCY_KEY, at);
        const m = sim.state.get("metrics") as { idempotencyHits: number };
        m.idempotencyHits += 1;
        sim.log.append(
          {
            type: "http.response",
            actor: "ApiServer",
            message: `200 replayed (idempotency) chargeRef=${cached.chargeRef}`,
            payload: { replayed: true },
          },
          at,
        );
        return;
      }
    }

    const release = await acquireLock();

    if (config.idempotencyEnabled) {
      const cachedAfterLock = idem.get(IDEMPOTENCY_KEY);
      if (cachedAfterLock) {
        idem.recordHit(IDEMPOTENCY_KEY, sim.clock.now);
        const m = sim.state.get("metrics") as { idempotencyHits: number };
        m.idempotencyHits += 1;
        release();
        sim.log.append(
          {
            type: "http.response",
            actor: "ApiServer",
            message: `200 replayed after lock`,
            payload: { replayed: true },
          },
          sim.clock.now,
        );
        return;
      }
    }

    chargeOnce();

    if (config.idempotencyEnabled) {
      idem.set(
        IDEMPOTENCY_KEY,
        { status: "completed", chargeRef: PAYMENT_REF, storedAt: sim.clock.now },
        sim.clock.now,
      );
    }

    release();

    sim.log.append(
      {
        type: "http.response",
        actor: "ApiServer",
        message: `200 OK chargeRef=${PAYMENT_REF}`,
        payload: { amountMinor: config.amountMinor },
      },
      sim.clock.now,
    );
  };

  let t = 0;
  if (config.concurrentDuplicates && !config.idempotencyEnabled) {
    sim.scheduler.schedule(0, () => processPayment(1), "race-a");
    sim.scheduler.schedule(0, () => processPayment(2), "race-b");
    t = config.retryDelayMs;
    for (let i = 2; i < config.clientAttempts; i++) {
      const attempt = i + 1;
      sim.scheduler.schedule(t, () => processPayment(attempt), "client-retry");
      t += config.retryDelayMs;
    }
  } else {
    for (let i = 0; i < config.clientAttempts; i++) {
      const attempt = i + 1;
      sim.scheduler.schedule(t, () => processPayment(attempt), "client-retry");
      t += config.retryDelayMs;
    }
  }

  await sim.scheduler.drain();

  const invariants = sim.checkInvariants();
  const metricsState = sim.state.get("metrics") as {
    chargeCount: number;
    idempotencyHits: number;
  };

  sim.log.append({ type: "scenario.end", message: "Scenario finished" }, sim.clock.now);

  return {
    seed: config.seed,
    config,
    events: [...sim.log.getAll()],
    invariants,
    metrics: {
      chargeCount: metricsState.chargeCount,
      idempotencyHits: metricsState.idempotencyHits,
      clientAccountBalance: ledger.balance(CLIENT),
    },
  };
}

export const CH04_BREAK_IT_CONFIG: IdempotencyScenarioConfig = {
  seed: 424242,
  idempotencyEnabled: false,
  amountMinor: 1999,
  clientAttempts: 3,
  retryDelayMs: 50,
  concurrentDuplicates: true,
};

export const CH04_FIX_IT_CONFIG: IdempotencyScenarioConfig = {
  ...CH04_BREAK_IT_CONFIG,
  idempotencyEnabled: true,
};