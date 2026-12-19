import { Ledger } from "../actors/ledger.js";
import { BankPSP } from "../actors/bank-psp.js";
import { createSimulator, snapshotRun } from "../core/simulator.js";
import { ledgerBalanced, noDoubleChargeForRef } from "../invariants/ledger.js";
import type { SimEvent } from "../core/event-log.js";
import type { Frame, InvariantResult } from "../core/simulator.js";

export type PaymentStatus = "pending" | "succeeded" | "unknown" | "failed";

export interface BankTimeoutScenarioConfig {
  seed: number;
  /** When timeout, call bank status API before retrying charge. */
  statusPollingEnabled: boolean;
  /** Ignore duplicate webhooks with same event id. */
  webhookDedupEnabled: boolean;
  bankLatencyMs: number;
  timeoutProbability: number;
  /** When set, bank always times out (deterministic demo). */
  forceBankTimeout: boolean;
  /** Duplicate late webhook deliveries. */
  webhookDuplicates: number;
}

export interface BankTimeoutScenarioResult {
  seed: number;
  config: BankTimeoutScenarioConfig;
  events: SimEvent[];
  invariants: InvariantResult[];
  metrics: {
    finalStatus: PaymentStatus;
    ledgerDebitsForPayment: number;
    unknownDurationMs: number;
    webhooksProcessed: number;
  };
  frames: Frame[];
  firstViolation?: { invariant: string; seq: number; node?: string };
}

const PAYMENT_REF = "pay-bank-1";
const WEBHOOK_ID = "wh-99";

export async function runBankTimeoutScenario(
  config: BankTimeoutScenarioConfig,
): Promise<BankTimeoutScenarioResult> {
  const sim = createSimulator({ seed: config.seed });
  const ledger = new Ledger(sim.log);
  const bank = new BankPSP(sim.log, sim.rng);

  const CLIENT = "client";
  const MERCHANT = "merchant";
  const SYSTEM = "system-float";
  ledger.postTransfer(SYSTEM, CLIENT, 20_000, "seed", 0);

  sim.state.set("ledger", ledger);
  const seenWebhooks = new Set<string>();
  let status: PaymentStatus = "pending";
  let unknownSince = -1;
  let webhooksProcessed = 0;

  const setStatus = (next: PaymentStatus, reason: string): void => {
    status = next;
    sim.log.append(
      {
        type: "payment.state",
        actor: "ApiServer",
        message: `${PAYMENT_REF} → ${next} (${reason})`,
        payload: { status: next, reason },
      },
      sim.clock.now,
    );
  };

  sim.registerInvariant(ledgerBalanced);
  sim.registerInvariant(noDoubleChargeForRef(PAYMENT_REF));
  sim.registerInvariant(() => ({
    name: "noStuckUnknown",
    ok: status !== "unknown",
    message: status === "unknown" ? "payment still unknown after timeout" : `status ${status}`,
    at: sim.clock.now,
  }));

  sim.log.append(
    { type: "scenario.start", message: "Chapter 7: Bank timeout", payload: { ...config } },
    0,
  );

  const captureToMerchant = (): void => {
    ledger.postTransfer(CLIENT, MERCHANT, 2500, PAYMENT_REF, sim.clock.now);
  };

  const processWebhook = (eventId: string, bankApproved: boolean): void => {
    sim.log.append(
      {
        type: "webhook.received",
        actor: "Webhook",
        message: `Bank webhook ${eventId} approved=${bankApproved}`,
        payload: { eventId, bankApproved },
      },
      sim.clock.now,
    );

    if (config.webhookDedupEnabled && seenWebhooks.has(eventId)) {
      sim.log.append(
        {
          type: "webhook.received",
          actor: "Webhook",
          message: `Duplicate ${eventId} ignored`,
          payload: { duplicate: true },
        },
        sim.clock.now,
      );
      return;
    }
    seenWebhooks.add(eventId);
    webhooksProcessed += 1;

    if (bankApproved) {
      if (config.webhookDedupEnabled) {
        if (status !== "succeeded") {
          captureToMerchant();
          setStatus("succeeded", "webhook");
        }
      } else {
        captureToMerchant();
        setStatus("succeeded", "webhook");
      }
    }
  };

  sim.scheduler.schedule(0, () => {
    setStatus("pending", "created");
    const result = config.forceBankTimeout
      ? (() => {
          const settledAt = sim.clock.now + config.bankLatencyMs;
          sim.log.append(
            {
              type: "bank.request",
              actor: "AcmeBank",
              message: `Authorize 2500 for ${PAYMENT_REF} (forced timeout)`,
              payload: {},
            },
            sim.clock.now,
          );
          sim.log.append(
            {
              type: "bank.timeout",
              actor: "AcmeBank",
              message: `No response within deadline for ${PAYMENT_REF}`,
              payload: { forced: true },
            },
            settledAt,
          );
          return {
            outcome: "timeout" as const,
            bankRef: `bank-${PAYMENT_REF}`,
            settledAt,
          };
        })()
      : bank.callAuthorize(
          2500,
          PAYMENT_REF,
          sim.clock.now,
          config.bankLatencyMs,
          config.timeoutProbability,
        );

    if (result.outcome === "timeout") {
      setStatus("unknown", "bank deadline exceeded");
      unknownSince = sim.clock.now;

      if (config.statusPollingEnabled) {
        sim.scheduler.scheduleAfter(config.bankLatencyMs, () => {
          sim.log.append(
            {
              type: "bank.request",
              actor: "AcmeBank",
              message: `GET /status ${PAYMENT_REF}`,
              payload: {},
            },
            sim.clock.now,
          );
          sim.log.append(
            {
              type: "bank.response",
              actor: "AcmeBank",
              message: "status=approved",
              payload: { approved: true },
            },
            sim.clock.now,
          );
          captureToMerchant();
          setStatus("succeeded", "status poll after unknown");
        }, "status-poll");
      }

      for (let i = 0; i < config.webhookDuplicates; i++) {
        sim.scheduler.scheduleAfter(
          config.bankLatencyMs + 20 + i * 10,
          () => processWebhook(WEBHOOK_ID, true),
          "webhook-dup",
        );
      }
    } else if (result.outcome === "approved") {
      captureToMerchant();
      setStatus("succeeded", "sync bank response");
    } else {
      setStatus("failed", "bank declined");
    }
  }, "pay-start");

  await sim.scheduler.drain();

  const invariants = sim.checkInvariants();
  const unknownDurationMs = unknownSince >= 0 ? sim.clock.now - unknownSince : 0;

  sim.log.append({ type: "scenario.end", message: "Done" }, sim.clock.now);

  return {
    seed: config.seed,
    config,
    events: [...sim.log.getAll()],
    invariants,
    metrics: {
      finalStatus: status,
      ledgerDebitsForPayment: ledger.countDebitsForRef(PAYMENT_REF),
      unknownDurationMs,
      webhooksProcessed,
    },
    ...snapshotRun(sim),
  };
}

export const CH07_BREAK_IT_CONFIG: BankTimeoutScenarioConfig = {
  seed: 7777,
  statusPollingEnabled: false,
  webhookDedupEnabled: false,
  bankLatencyMs: 200,
  timeoutProbability: 0.65,
  forceBankTimeout: true,
  webhookDuplicates: 3,
};

export const CH07_FIX_IT_CONFIG: BankTimeoutScenarioConfig = {
  ...CH07_BREAK_IT_CONFIG,
  statusPollingEnabled: true,
  webhookDedupEnabled: true,
};