import { Ledger } from "../actors/ledger.js";
import { createSimulator, snapshotRun } from "../core/simulator.js";
import { ledgerBalanced } from "../invariants/ledger.js";
import type { SimEvent } from "../core/event-log.js";
import type { Frame, InvariantResult } from "../core/simulator.js";

export interface OutboxScenarioConfig {
  seed: number;
  outboxEnabled: boolean;
  crashAfterDbCommit: boolean;
}

export interface OutboxScenarioResult {
  config: OutboxScenarioConfig;
  events: SimEvent[];
  invariants: InvariantResult[];
  metrics: {
    dbCommitted: boolean;
    eventPublished: boolean;
    outboxRelayed: boolean;
    downstreamProcessed: boolean;
  };
  frames: Frame[];
  firstViolation?: { invariant: string; seq: number; node?: string };
}

export async function runOutboxScenario(
  config: OutboxScenarioConfig,
): Promise<OutboxScenarioResult> {
  const sim = createSimulator({ seed: config.seed });
  const ledger = new Ledger(sim.log);
  const CLIENT = "client";
  const MERCHANT = "merchant";
  const SYSTEM = "system-float";
  ledger.postTransfer(SYSTEM, CLIENT, 5000, "seed", 0);

  sim.state.set("ledger", ledger);
  const flags = {
    dbCommitted: false,
    eventPublished: false,
    outboxRelayed: false,
    downstreamProcessed: false,
  };

  sim.registerInvariant(ledgerBalanced);
  sim.registerInvariant(() => ({
    name: "eventuallyPublished",
    ok: flags.downstreamProcessed,
    message: flags.downstreamProcessed
      ? "Downstream saw OrderPaid"
      : "Downstream missing OrderPaid event",
    at: sim.clock.now,
  }));

  sim.log.append(
    { type: "scenario.start", message: "Chapter 6: Outbox", payload: { ...config } },
    0,
  );

  const outbox: Array<{ id: string; payload: string }> = [];
  let relayTimer: number | null = null;

  const publishDownstream = (source: string): void => {
    flags.eventPublished = true;
    flags.downstreamProcessed = true;
    sim.log.append(
      {
        type: "payment.state",
        actor: "Downstream",
        message: `OrderPaid processed (${source})`,
        payload: { source },
      },
      sim.clock.now,
    );
  };

  const relayOutbox = (): void => {
    if (outbox.length === 0) return;
    flags.outboxRelayed = true;
    const row = outbox.shift()!;
    sim.log.append(
      {
        type: "http.response",
        actor: "OutboxRelay",
        message: `Published ${row.id} to queue`,
        payload: { id: row.id },
      },
      sim.clock.now,
    );
    publishDownstream("outbox-relay");
  };

  sim.scheduler.schedule(0, () => {
    sim.log.append(
      { type: "http.request", actor: "ApiServer", message: "BEGIN order + outbox tx" },
      0,
    );
    ledger.postTransfer(CLIENT, MERCHANT, 1200, "order-1", 0);
    flags.dbCommitted = true;

    if (config.outboxEnabled) {
      outbox.push({ id: "evt-1", payload: "OrderPaid" });
      sim.log.append(
        {
          type: "ledger.debit",
          actor: "Database",
          message: "Inserted outbox row evt-1",
          payload: {},
        },
        0,
      );
    }

    if (config.crashAfterDbCommit && !config.outboxEnabled) {
      sim.log.append(
        {
          type: "wallet.naive",
          actor: "ApiServer",
          message: "CRASH before publish",
          payload: {},
        },
        1,
      );
      return;
    }

    if (!config.outboxEnabled) {
      publishDownstream("inline-publish");
      return;
    }

    if (config.crashAfterDbCommit) {
      sim.log.append(
        {
          type: "wallet.naive",
          actor: "ApiServer",
          message: "CRASH after commit (outbox row safe)",
          payload: {},
        },
        1,
      );
      relayTimer = sim.scheduler.scheduleAfter(50, relayOutbox, "outbox-relay");
      return;
    }

    relayOutbox();
  }, "checkout");

  await sim.scheduler.drain();

  const invariants = sim.checkInvariants();
  sim.log.append({ type: "scenario.end", message: "Done" }, sim.clock.now);

  void relayTimer;

  return {
    config,
    events: [...sim.log.getAll()],
    invariants,
    metrics: { ...flags },
    ...snapshotRun(sim),
  };
}

export const CH06_BREAK_IT_CONFIG: OutboxScenarioConfig = {
  seed: 606,
  outboxEnabled: false,
  crashAfterDbCommit: true,
};

export const CH06_FIX_IT_CONFIG: OutboxScenarioConfig = {
  seed: 606,
  outboxEnabled: true,
  crashAfterDbCommit: true,
};