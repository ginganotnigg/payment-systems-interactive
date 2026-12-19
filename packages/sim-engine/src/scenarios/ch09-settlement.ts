import { Ledger } from "../actors/ledger.js";
import { createSimulator, snapshotRun } from "../core/simulator.js";
import { ledgerBalanced, noDoubleChargeForRef } from "../invariants/ledger.js";
import { moneyConserved } from "../invariants/money.js";
import type { SimEvent } from "../core/event-log.js";
import type { Frame, InvariantResult } from "../core/simulator.js";

export interface SettlementScenarioConfig {
  seed: number;
  captureMinor: number;
  feeMinor: number;
  partialRefundMinor: number;
  /** Net settlement batch posts merchant payout correctly after fee. */
  correctNetting: boolean;
}

export interface SettlementScenarioResult {
  config: SettlementScenarioConfig;
  events: SimEvent[];
  invariants: InvariantResult[];
  metrics: {
    merchantNetMinor: number;
    platformFeeMinor: number;
    customerRefundedMinor: number;
  };
  frames: Frame[];
  firstViolation?: { invariant: string; seq: number; node?: string };
}

const PAY_REF = "pay-settle-1";
const REFUND_REF = "ref-partial-1";

export async function runSettlementScenario(
  config: SettlementScenarioConfig,
): Promise<SettlementScenarioResult> {
  const sim = createSimulator({ seed: config.seed });
  const ledger = new Ledger(sim.log);

  const CUSTOMER = "customer";
  const MERCHANT = "merchant";
  const PLATFORM = "platform";
  const BANK = "bank-float";
  const initial = 50_000;

  ledger.postTransfer(BANK, CUSTOMER, initial, "seed", 0);

  sim.state.set("ledger", ledger);
  sim.state.set("initial", initial);

  sim.registerInvariant(ledgerBalanced);
  sim.registerInvariant(
    moneyConserved((s) => {
      const l = s.get("ledger") as Ledger;
      return l.balance(CUSTOMER) + l.balance(MERCHANT) + l.balance(PLATFORM);
    }, initial),
  );
  sim.registerInvariant(noDoubleChargeForRef(REFUND_REF));
  const fairMerchantNet =
    config.captureMinor - config.feeMinor - config.partialRefundMinor;
  sim.registerInvariant((ctx) => {
    const l = ctx.state.get("ledger") as Ledger;
    const actual = l.balance(MERCHANT);
    const ok = actual === fairMerchantNet;
    return {
      name: "merchantNetCorrect",
      ok,
      message: ok
        ? `merchant net ${actual}`
        : `merchant net ${actual}, expected ${fairMerchantNet}`,
      at: ctx.clock.now,
    };
  });

  sim.log.append(
    { type: "scenario.start", message: "Chapter 9: Settlement & refund", payload: { ...config } },
    0,
  );

  let platformFee = 0;
  let customerRefunded = 0;

  sim.scheduler.schedule(0, () => {
    ledger.postTransfer(CUSTOMER, MERCHANT, config.captureMinor, PAY_REF, 0);
    sim.log.append(
      { type: "payment.state", actor: "Gateway", message: "captured", payload: {} },
      0,
    );
  }, "capture");

  sim.scheduler.schedule(10, () => {
    if (config.correctNetting) {
      ledger.postTransfer(MERCHANT, PLATFORM, config.feeMinor, "fee", 10);
      platformFee = config.feeMinor;
    } else {
      ledger.postTransfer(MERCHANT, PLATFORM, config.feeMinor * 2, "fee-wrong", 10);
      platformFee = config.feeMinor * 2;
    }
    sim.log.append(
      { type: "payment.state", actor: "Settlement", message: "fees applied", payload: {} },
      10,
    );
  }, "fees");

  sim.scheduler.schedule(20, () => {
    const refund = config.partialRefundMinor;
    ledger.postTransfer(MERCHANT, CUSTOMER, refund, REFUND_REF, 20);
    customerRefunded = refund;
    sim.log.append(
      { type: "payment.state", actor: "Gateway", message: `partial refund ${refund}`, payload: {} },
      20,
    );
  }, "refund");

  await sim.scheduler.drain();

  const invariants = sim.checkInvariants();
  sim.log.append({ type: "scenario.end", message: "Done" }, sim.clock.now);

  return {
    config,
    events: [...sim.log.getAll()],
    invariants,
    metrics: {
      merchantNetMinor: ledger.balance(MERCHANT),
      platformFeeMinor: platformFee,
      customerRefundedMinor: customerRefunded,
    },
    ...snapshotRun(sim),
  };
}

export const CH09_BREAK_IT_CONFIG: SettlementScenarioConfig = {
  seed: 909,
  captureMinor: 10_000,
  feeMinor: 300,
  partialRefundMinor: 2_000,
  correctNetting: false,
};

export const CH09_FIX_IT_CONFIG: SettlementScenarioConfig = {
  ...CH09_BREAK_IT_CONFIG,
  correctNetting: true,
};