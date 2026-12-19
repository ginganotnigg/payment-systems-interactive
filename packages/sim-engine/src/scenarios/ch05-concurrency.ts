import { Ledger } from "../actors/ledger.js";
import { createSimulator, snapshotRun } from "../core/simulator.js";
import { ledgerBalanced } from "../invariants/ledger.js";
import type { SimEvent } from "../core/event-log.js";
import type { Frame, InvariantResult } from "../core/simulator.js";

export type LockStrategy = "none" | "for_update" | "optimistic";

export interface ConcurrencyScenarioConfig {
  seed: number;
  strategy: LockStrategy;
  startingBalanceMinor: number;
  withdrawalMinor: number;
  concurrentRequests: number;
}

export interface ConcurrencyScenarioResult {
  config: ConcurrencyScenarioConfig;
  events: SimEvent[];
  invariants: InvariantResult[];
  metrics: {
    successfulWithdrawals: number;
    endingBalance: number;
  };
  frames: Frame[];
  firstViolation?: { invariant: string; seq: number; node?: string };
}

const CLIENT = "client";
const CASH = "vault";

export async function runConcurrencyScenario(
  config: ConcurrencyScenarioConfig,
): Promise<ConcurrencyScenarioResult> {
  const sim = createSimulator({ seed: config.seed });
  const ledger = new Ledger(sim.log);
  ledger.postTransfer(CASH, CLIENT, config.startingBalanceMinor, "seed", 0);

  sim.state.set("ledger", ledger);
  let version = 0;
  let dbLock = false;
  let success = 0;

  sim.registerInvariant(ledgerBalanced);
  sim.registerInvariant((ctx) => {
    const l = ctx.state.get("ledger") as Ledger;
    const bal = l.balance(CLIENT);
    const ok = bal >= 0;
    return {
      name: "noNegativeBalance",
      ok,
      message: ok ? `client balance ${bal} ≥ 0` : `client balance ${bal} < 0`,
      at: ctx.clock.now,
    };
  });

  sim.log.append(
    { type: "scenario.start", message: "Chapter 5: Concurrency", payload: { ...config } },
    0,
  );

  const acquire = (): boolean => {
    if (config.strategy !== "for_update") return true;
    if (dbLock) return false;
    dbLock = true;
    return true;
  };

  const release = (): void => {
    if (config.strategy === "for_update") dbLock = false;
  };

  const beginWithdraw = (id: number): void => {
    const at = sim.clock.now;
    if (!acquire()) {
      sim.scheduler.scheduleAfter(5, () => beginWithdraw(id), "lock-wait");
      return;
    }

    const snapBalance = ledger.balance(CLIENT);
    const snapVersion = version;

    sim.log.append(
      {
        type: "http.request",
        actor: "Client",
        message: `READ balance=${snapBalance} (request #${id})`,
        payload: { id, snapBalance },
      },
      at,
    );

    sim.scheduler.scheduleAfter(10, () => {
      if (config.strategy === "optimistic" && snapVersion !== version) {
        sim.log.append(
          {
            type: "http.response",
            actor: "ApiServer",
            message: `409 version conflict #${id}`,
          },
          sim.clock.now,
        );
        release();
        return;
      }

      const amount = config.withdrawalMinor;
      const checkBalance =
        config.strategy === "none" ? snapBalance : ledger.balance(CLIENT);

      if (checkBalance < amount) {
        sim.log.append(
          {
            type: "http.response",
            actor: "ApiServer",
            message: `409 insufficient funds #${id}`,
          },
          sim.clock.now,
        );
        release();
        return;
      }

      ledger.postTransfer(CLIENT, CASH, amount, `w-${id}`, sim.clock.now);
      version += 1;
      success += 1;
      sim.log.append(
        { type: "http.response", actor: "ApiServer", message: `200 OK withdraw #${id}` },
        sim.clock.now,
      );
      release();
    }, "withdraw-commit");
  };

  for (let i = 0; i < config.concurrentRequests; i++) {
    sim.scheduler.schedule(0, () => beginWithdraw(i + 1), "withdraw-start");
  }

  await sim.scheduler.drain();

  const invariants = sim.checkInvariants();
  sim.log.append({ type: "scenario.end", message: "Done" }, sim.clock.now);

  return {
    config,
    events: [...sim.log.getAll()],
    invariants,
    metrics: {
      successfulWithdrawals: success,
      endingBalance: ledger.balance(CLIENT),
    },
    ...snapshotRun(sim),
  };
}

export const CH05_BREAK_IT_CONFIG: ConcurrencyScenarioConfig = {
  seed: 505,
  strategy: "none",
  startingBalanceMinor: 1000,
  withdrawalMinor: 800,
  concurrentRequests: 2,
};

export const CH05_FIX_IT_CONFIG: ConcurrencyScenarioConfig = {
  ...CH05_BREAK_IT_CONFIG,
  strategy: "for_update",
};