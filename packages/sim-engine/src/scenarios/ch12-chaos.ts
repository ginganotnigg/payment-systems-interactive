import { Ledger } from "../actors/ledger.js";
import { IdempotencyStore } from "../actors/idempotency-store.js";
import { createSimulator, snapshotRun } from "../core/simulator.js";
import { ledgerBalanced, noDoubleChargeForRef } from "../invariants/ledger.js";
import { moneyConserved } from "../invariants/money.js";
import type { SimEvent } from "../core/event-log.js";
import type { Frame, InvariantResult } from "../core/simulator.js";

export interface ChaosScenarioConfig {
  seed: number;
  defensesEnabled: boolean;
  clientRetries: number;
  webhookDuplicates: number;
  idemKey?: boolean;
  webhookDedup?: boolean;
}

export interface ChaosScenarioResult {
  config: ChaosScenarioConfig;
  events: SimEvent[];
  invariants: InvariantResult[];
  metrics: {
    charges: number;
    idempotencyHits: number;
    downstreamOk: boolean;
  };
  frames: Frame[];
  firstViolation?: { invariant: string; seq: number; node?: string };
}

const IDEM_KEY = "chaos-1";
const PAY_REF = "chaos-pay";

export async function runChaosScenario(config: ChaosScenarioConfig): Promise<ChaosScenarioResult> {
  const sim = createSimulator({ seed: config.seed });
  const ledger = new Ledger(sim.log);
  const idem = new IdempotencyStore(sim.log);

  const CLIENT = "client";
  const MERCHANT = "merchant";
  const BANK = "bank-float";
  const initial = 30_000;
  ledger.postTransfer(BANK, CLIENT, initial, "seed", 0);

  sim.state.set("ledger", ledger);
  sim.state.set("initial", initial);

  const idemOn = config.idemKey ?? config.defensesEnabled;
  const dedupOn = config.webhookDedup ?? config.defensesEnabled;
  let charges = 0;
  let idemHits = 0;
  let downstreamOk = false;
  const seenWebhooks = new Set<string>();

  sim.registerInvariant(ledgerBalanced);
  sim.registerInvariant(
    moneyConserved((s) => {
      const l = s.get("ledger") as Ledger;
      return l.balance(CLIENT) + l.balance(MERCHANT);
    }, initial),
  );
  sim.registerInvariant(noDoubleChargeForRef(PAY_REF));

  const charge = (): void => {
    charges += 1;
    ledger.postTransfer(CLIENT, MERCHANT, 1500, PAY_REF, sim.clock.now);
  };

  const processPayment = (attempt: number): void => {
    sim.log.append(
      {
        type: "http.request",
        actor: "Client",
        message: `POST /pay attempt ${attempt}`,
        payload: { attempt, key: IDEM_KEY },
      },
      sim.clock.now,
    );

    if (idemOn) {
      const cached = idem.get(IDEM_KEY);
      if (cached) {
        idemHits += 1;
        idem.recordHit(IDEM_KEY, sim.clock.now);
        return;
      }
      charge();
      idem.set(
        IDEM_KEY,
        { status: "completed", chargeRef: PAY_REF, storedAt: sim.clock.now },
        sim.clock.now,
      );
      return;
    }

    charge();
  };

  const webhook = (n: number): void => {
    const evt = `wh-${n}`;
    sim.log.append(
      { type: "webhook.received", actor: "Bank", message: `webhook ${evt}`, payload: {} },
      sim.clock.now,
    );
    if (dedupOn && seenWebhooks.has(evt)) return;
    seenWebhooks.add(evt);
    // Naive webhook re-captures the same payment ref instead of treating it as a new charge intent.
    if (!dedupOn) charge();
    downstreamOk = true;
  };

  sim.log.append(
    { type: "scenario.start", message: "Chapter 12: Chaos capstone", payload: { ...config } },
    0,
  );

  for (let i = 0; i < config.clientRetries; i++) {
    sim.scheduler.schedule(i * 30, () => processPayment(i + 1), "retry");
  }
  for (let w = 0; w < config.webhookDuplicates; w++) {
    sim.scheduler.schedule(100 + w * 5, () => webhook(w + 1), "wh");
  }

  await sim.scheduler.drain();

  const invariants = sim.checkInvariants();
  sim.log.append({ type: "scenario.end", message: "Done" }, sim.clock.now);

  return {
    config,
    events: [...sim.log.getAll()],
    invariants,
    metrics: { charges, idempotencyHits: idemHits, downstreamOk },
    ...snapshotRun(sim),
  };
}

export const CH12_BREAK_IT_CONFIG: ChaosScenarioConfig = {
  seed: 1212,
  defensesEnabled: false,
  clientRetries: 3,
  webhookDuplicates: 2,
};

export const CH12_FIX_IT_CONFIG: ChaosScenarioConfig = {
  ...CH12_BREAK_IT_CONFIG,
  defensesEnabled: true,
};