import { Ledger } from "../actors/ledger.js";
import { NaiveWallet } from "../actors/naive-wallet.js";
import { createSimulator, snapshotRun } from "../core/simulator.js";
import { ledgerBalanced, noDoubleChargeForRef } from "../invariants/ledger.js";
import { moneyConserved } from "../invariants/money.js";
import type { SimEvent } from "../core/event-log.js";
import type { Frame, InvariantResult } from "../core/simulator.js";

export interface NaiveTransferScenarioConfig {
  seed: number;
  useLedger: boolean;
  /** Reject overlapping transfers for the same payment ref (single-flight). */
  singleFlightEnabled: boolean;
  clientClicks: number;
  amountMinor: number;
  /** Stop after debiting client, before crediting merchant. */
  crashAfterDebit: boolean;
}

export interface NaiveTransferScenarioResult {
  seed: number;
  config: NaiveTransferScenarioConfig;
  events: SimEvent[];
  invariants: InvariantResult[];
  metrics: {
    completedTransfers: number;
    clientBalance: number;
    merchantBalance: number;
  };
  frames: Frame[];
  firstViolation?: { invariant: string; seq: number; node?: string };
}

const PAYMENT_REF = "pay-ui-1";
const INITIAL = 10_000;

export async function runNaiveTransferScenario(
  config: NaiveTransferScenarioConfig,
): Promise<NaiveTransferScenarioResult> {
  const sim = createSimulator({ seed: config.seed });
  const naive = new NaiveWallet(sim.log);
  const ledger = new Ledger(sim.log);

  const CLIENT = "client";
  const MERCHANT = "merchant";
  const SYSTEM = "system-float";

  naive.setBalance(CLIENT, INITIAL);
  naive.setBalance(MERCHANT, 0);
  if (config.useLedger) {
    ledger.postTransfer(SYSTEM, CLIENT, INITIAL, "seed", 0);
    sim.state.set("ledger", ledger);
  }

  sim.state.set("naive", naive);
  sim.state.set("initialTotal", INITIAL);
  sim.state.set("metrics", { completedTransfers: 0 });

  sim.registerInvariant(
    moneyConserved((state) => {
      if (config.useLedger) {
        const l = state.get("ledger") as Ledger;
        return l.balance(CLIENT) + l.balance(MERCHANT);
      }
      const n = state.get("naive") as NaiveWallet;
      return n.totalHeld();
    }, INITIAL),
  );

  if (config.useLedger) {
    sim.registerInvariant(ledgerBalanced);
    sim.registerInvariant(noDoubleChargeForRef(PAYMENT_REF));
  }

  let inFlight = false;

  sim.log.append(
    {
      type: "scenario.start",
      message: "Chapter 0: Naive transfer",
      payload: { ...config },
    },
    0,
  );

  const runTransfer = (): void => {
    const at = sim.clock.now;
    sim.log.append(
      {
        type: "http.request",
        actor: "Client",
        message: `User clicks Pay (${PAYMENT_REF})`,
        payload: { ref: PAYMENT_REF },
      },
      at,
    );

    if (config.singleFlightEnabled && inFlight) {
      sim.log.append(
        {
          type: "http.response",
          actor: "ApiServer",
          message: "409 payment already in progress",
        },
        at,
      );
      return;
    }
    inFlight = true;

    if (config.useLedger) {
      if (config.singleFlightEnabled && ledger.countDebitsForRef(PAYMENT_REF) > 0) {
        sim.log.append(
          {
            type: "http.response",
            actor: "ApiServer",
            message: "409 duplicate payment ref",
          },
          at,
        );
        inFlight = false;
        return;
      }
      try {
        ledger.postTransfer(CLIENT, MERCHANT, config.amountMinor, PAYMENT_REF, at);
        const m = sim.state.get("metrics") as { completedTransfers: number };
        m.completedTransfers += 1;
        sim.log.append(
          { type: "http.response", actor: "ApiServer", message: "200 OK" },
          at,
        );
      } catch {
        sim.log.append(
          { type: "http.response", actor: "ApiServer", message: "500 insufficient funds" },
          at,
        );
      }
      inFlight = false;
      return;
    }

    const completeCredit = !config.crashAfterDebit;
    naive.transferTwoStep(CLIENT, MERCHANT, config.amountMinor, PAYMENT_REF, at, completeCredit);
    if (completeCredit) {
      const m = sim.state.get("metrics") as { completedTransfers: number };
      m.completedTransfers += 1;
    }
    inFlight = false;
    sim.log.append(
      {
        type: "http.response",
        actor: "ApiServer",
        message: completeCredit ? "200 OK" : "502 gateway crash",
      },
      at + 2,
    );
  };

  for (let i = 0; i < config.clientClicks; i++) {
    sim.scheduler.schedule(i * 40, runTransfer, "client-click");
  }

  await sim.scheduler.drain();

  const invariants = sim.checkInvariants();
  const metricsState = sim.state.get("metrics") as { completedTransfers: number };

  sim.log.append({ type: "scenario.end", message: "Done" }, sim.clock.now);

  const clientBalance = config.useLedger ? ledger.balance(CLIENT) : naive.getBalance(CLIENT);
  const merchantBalance = config.useLedger ? ledger.balance(MERCHANT) : naive.getBalance(MERCHANT);

  return {
    seed: config.seed,
    config,
    events: [...sim.log.getAll()],
    invariants,
    metrics: {
      completedTransfers: metricsState.completedTransfers,
      clientBalance,
      merchantBalance,
    },
    ...snapshotRun(sim),
  };
}

export const CH00_BREAK_IT_CONFIG: NaiveTransferScenarioConfig = {
  seed: 1000,
  useLedger: false,
  singleFlightEnabled: false,
  clientClicks: 2,
  amountMinor: 1500,
  crashAfterDebit: true,
};

export const CH00_FIX_IT_CONFIG: NaiveTransferScenarioConfig = {
  seed: 1000,
  useLedger: true,
  singleFlightEnabled: true,
  clientClicks: 2,
  amountMinor: 1500,
  crashAfterDebit: true,
};