import { annotateEvent } from "../core/annotate.js";
import type { GuardId } from "../core/event-log.js";
import type { ScenarioDefinition, ScenarioTrace, Topology } from "../core/scenario.js";
import type { Frame } from "../core/simulator.js";
import type { InvariantResult } from "../core/simulator.js";
import {
  CH00_BREAK_IT_CONFIG,
  runNaiveTransferScenario,
} from "./ch00-naive-transfer.js";
import {
  CH04_BREAK_IT_CONFIG,
  runIdempotencyScenario,
} from "./ch04-idempotency.js";
import {
  CH05_BREAK_IT_CONFIG,
  runConcurrencyScenario,
  type LockStrategy,
} from "./ch05-concurrency.js";
import { CH06_BREAK_IT_CONFIG, runOutboxScenario } from "./ch06-outbox.js";
import { CH07_BREAK_IT_CONFIG, runBankTimeoutScenario } from "./ch07-bank-timeout.js";
import { CH09_BREAK_IT_CONFIG, runSettlementScenario } from "./ch09-settlement.js";
import { CH10_BREAK_IT_CONFIG, runFraudScenario } from "./ch10-fraud.js";
import { CH12_BREAK_IT_CONFIG, runChaosScenario } from "./ch12-chaos.js";

const LIVENESS = new Set(["eventuallyPublished", "noStuckUnknown", "fraudCaught"]);

function label(en: string, vi: string) {
  return { en, vi };
}

function topo(
  nodes: Topology["nodes"],
  edges: Topology["edges"],
  zones?: Topology["zones"],
): Topology {
  return { nodes, edges, zones };
}

function framesFrom(
  events: ScenarioTrace["events"],
  final: InvariantResult[],
): { frames: Frame[]; firstViolation?: ScenarioTrace["firstViolation"] } {
  const annotated = events.map(annotateEvent);
  let firstViolation: ScenarioTrace["firstViolation"];
  const frames: Frame[] = annotated
    .filter((e) => e.type !== "scheduled" && e.type !== "invariant.check")
    .map((event) => {
      const invariants: Frame["invariants"] = {};
      for (const inv of final) {
        // Safety failures are attributed at the end only when we cannot replay;
        // the player still highlights firstViolation computed below from debit counts.
        invariants[inv.name] = { ok: true, message: inv.message };
      }
      return {
        seq: event.seq ?? 0,
        time: event.time,
        event,
        balances: {},
        invariants,
      };
    });

  const debits = new Map<string, number>();
  let moneyBroke = false;
  const moneyFailed = final.some((inv) => inv.name === "moneyConserved" && !inv.ok);
  for (const frame of frames) {
    const payload = frame.event.payload ?? {};
    if (frame.event.type === "ledger.debit" && typeof payload.ref === "string") {
      const ref = payload.ref;
      debits.set(ref, (debits.get(ref) ?? 0) + 1);
      if ((debits.get(ref) ?? 0) > 1 && !firstViolation) {
        firstViolation = { invariant: "noDoubleCharge", seq: frame.seq, node: "ledger" };
      }
    }
    if (
      moneyFailed &&
      frame.event.type === "wallet.naive" &&
      payload.step === "debit" &&
      !moneyBroke
    ) {
      moneyBroke = true;
      if (!firstViolation) {
        firstViolation = { invariant: "moneyConserved", seq: frame.seq, node: "wallet" };
      }
    }
    if (firstViolation && frame.seq >= firstViolation.seq) {
      frame.invariants[firstViolation.invariant] = {
        ok: false,
        message: `${firstViolation.invariant} broken`,
      };
    }
  }

  const last = frames[frames.length - 1];
  if (last) {
    for (const inv of final) {
      if (!inv.ok && frameAlreadyFailed(frames, inv.name)) continue;
      last.invariants[inv.name] = { ok: inv.ok, message: inv.message };
      if (!inv.ok && !firstViolation) {
        firstViolation = {
          invariant: inv.name,
          seq: last.seq,
          node: LIVENESS.has(inv.name) ? last.event.to : last.event.to,
        };
        last.invariants[inv.name] = { ok: false, message: inv.message };
      }
    }
  }
  return { frames, firstViolation };
}

function frameAlreadyFailed(frames: Frame[], name: string): boolean {
  return frames.some((frame) => frame.invariants[name]?.ok === false);
}

function traceOf(
  scenarioId: string,
  seed: number,
  guards: GuardId[],
  result: {
    events: ScenarioTrace["events"];
    invariants: InvariantResult[];
    metrics: Record<string, number | string | boolean>;
    frames?: Frame[];
  },
): ScenarioTrace {
  const built = framesFrom(result.events, result.invariants);
  if (result.frames?.length) {
    const balances = new Map(result.frames.map((frame) => [frame.seq, frame.balances]));
    for (const frame of built.frames) {
      frame.balances = balances.get(frame.seq) ?? {};
    }
  }
  return {
    scenarioId,
    seed,
    guards,
    frames: built.frames,
    final: result.invariants,
    firstViolation: built.firstViolation,
    metrics: result.metrics,
    events: result.events.map(annotateEvent),
  };
}

const ch00: ScenarioDefinition = {
  id: "ch00-naive-transfer",
  topology: topo(
    [
      { id: "client", label: label("Customer", "Khách"), kind: "actor", pos: [0, 1], posMobile: [0, 0] },
      { id: "api", label: label("App server", "Máy chủ ứng dụng"), kind: "service", pos: [1, 1], posMobile: [0, 1] },
      { id: "wallet", label: label("Balance store", "Kho số dư"), kind: "store", pos: [2, 1], posMobile: [0, 2] },
    ],
    [
      { id: "c-a", from: "client", to: "api" },
      { id: "a-w", from: "api", to: "wallet" },
    ],
  ),
  guards: [],
  invariants: [
    { id: "moneyConserved", kind: "safety", label: label("Money conserved", "Tiền được bảo toàn") },
  ],
  defaultFaults: { clientClicks: 2, crashAfterDebit: true },
  presets: { break: [], fix: [] },
  async run({ seed, guards, faults }) {
    const result = await runNaiveTransferScenario({
      ...CH00_BREAK_IT_CONFIG,
      seed,
      useLedger: false,
      singleFlightEnabled: false,
      clientClicks: Number(faults.clientClicks ?? 2),
      crashAfterDebit: Boolean(faults.crashAfterDebit ?? true),
    });
    return traceOf(this.id, seed, [...guards], {
      events: result.events,
      invariants: result.invariants,
      metrics: result.metrics,
      frames: result.frames,
    });
  },
};

const ch04: ScenarioDefinition = {
  id: "ch04-idempotency",
  topology: topo(
    [
      { id: "client", label: label("Customer", "Khách"), kind: "actor", pos: [0, 1], posMobile: [0, 0] },
      { id: "api", label: label("App server", "Máy chủ ứng dụng"), kind: "service", pos: [1, 1], posMobile: [0, 1] },
      { id: "idemStore", label: label("Payment names", "Tên lần trả"), kind: "store", pos: [1, 0], posMobile: [0, 2], guard: "idemKey" },
      { id: "lock", label: label("Name lock", "Khóa theo tên"), kind: "service", pos: [2, 2], posMobile: [0, 3], guard: "idemLock" },
      { id: "ledger", label: label("Ledger", "Sổ cái"), kind: "store", pos: [2, 1], posMobile: [0, 4] },
    ],
    [
      { id: "c-a", from: "client", to: "api" },
      { id: "a-i", from: "api", to: "idemStore", guard: "idemKey" },
      { id: "a-k", from: "api", to: "lock", guard: "idemLock" },
      { id: "a-l", from: "api", to: "ledger" },
    ],
  ),
  guards: [
    { id: "idemKey", label: label("Idempotency-Key", "Idempotency-Key"), protects: ["noDoubleCharge"] },
    {
      id: "idemLock",
      label: label("Per-key lock", "Khóa theo key"),
      protects: ["noDoubleCharge"],
      requires: ["idemKey"],
    },
  ],
  invariants: [
    { id: "noDoubleCharge", kind: "safety", label: label("No double charge", "Không trừ hai lần") },
    { id: "ledgerBalanced", kind: "safety", label: label("Ledger balanced", "Sổ cái cân") },
  ],
  defaultFaults: { clientAttempts: 3, concurrentDuplicates: true },
  presets: { break: [], fix: ["idemKey", "idemLock"], keyOnly: ["idemKey"] },
  async run({ seed, guards, faults }) {
    const result = await runIdempotencyScenario({
      ...CH04_BREAK_IT_CONFIG,
      seed,
      idempotencyEnabled: guards.has("idemKey"),
      idempotencyLock: guards.has("idemLock"),
      clientAttempts: Number(faults.clientAttempts ?? 3),
      concurrentDuplicates: Boolean(faults.concurrentDuplicates ?? true),
    });
    return traceOf(this.id, seed, [...guards], {
      events: result.events,
      invariants: result.invariants,
      metrics: result.metrics,
      frames: result.frames,
    });
  },
};

const ch05: ScenarioDefinition = {
  id: "ch05-concurrency",
  topology: topo(
    [
      { id: "client", label: label("Customer", "Khách"), kind: "actor", pos: [0, 1], posMobile: [0, 0] },
      { id: "api", label: label("App server", "Máy chủ ứng dụng"), kind: "service", pos: [1, 1], posMobile: [0, 1] },
      { id: "ledger", label: label("Balance row", "Hàng số dư"), kind: "store", pos: [2, 1], posMobile: [0, 2] },
    ],
    [
      { id: "a", from: "client", to: "api" },
      { id: "l", from: "api", to: "ledger" },
    ],
  ),
  guards: [
    {
      id: "forUpdate",
      label: label("SELECT FOR UPDATE", "SELECT FOR UPDATE"),
      protects: ["noNegativeBalance"],
      exclusiveWith: ["optimistic"],
    },
    {
      id: "optimistic",
      label: label("Optimistic version", "Khóa lạc quan"),
      protects: ["noNegativeBalance"],
      exclusiveWith: ["forUpdate"],
    },
  ],
  invariants: [
    { id: "noNegativeBalance", kind: "safety", label: label("No negative balance", "Không âm số dư") },
    { id: "ledgerBalanced", kind: "safety", label: label("Ledger balanced", "Sổ cái cân") },
  ],
  defaultFaults: {},
  presets: { break: [], fix: ["forUpdate"] },
  async run({ seed, guards }) {
    let strategy: LockStrategy = "none";
    if (guards.has("forUpdate")) strategy = "for_update";
    else if (guards.has("optimistic")) strategy = "optimistic";
    const result = await runConcurrencyScenario({ ...CH05_BREAK_IT_CONFIG, seed, strategy });
    return traceOf(this.id, seed, [...guards], {
      events: result.events,
      invariants: result.invariants,
      metrics: result.metrics,
      frames: result.frames,
    });
  },
};

const ch06: ScenarioDefinition = {
  id: "ch06-outbox",
  topology: topo(
    [
      { id: "client", label: label("Customer", "Khách"), kind: "actor", pos: [0, 2], posMobile: [0, 0] },
      { id: "api", label: label("App server", "Máy chủ ứng dụng"), kind: "service", pos: [0, 1], posMobile: [0, 1] },
      { id: "ledger", label: label("Database", "Cơ sở dữ liệu"), kind: "store", pos: [1, 1], posMobile: [0, 2] },
      { id: "outbox", label: label("Outbox", "Hộp thư đi"), kind: "store", pos: [1, 0], posMobile: [0, 3], guard: "outbox" },
      { id: "relay", label: label("Sender", "Người gửi"), kind: "service", pos: [2, 0], posMobile: [0, 4], guard: "outbox" },
      { id: "downstream", label: label("Next system", "Hệ thống tiếp"), kind: "external", pos: [2, 1], posMobile: [0, 5] },
    ],
    [
      { id: "c-a", from: "client", to: "api" },
      { id: "db", from: "api", to: "ledger" },
      { id: "ob", from: "api", to: "outbox", guard: "outbox" },
      { id: "rl", from: "outbox", to: "relay", guard: "outbox" },
      { id: "ds", from: "relay", to: "downstream", guard: "outbox" },
    ],
  ),
  guards: [{ id: "outbox", label: label("Transactional outbox", "Outbox"), protects: ["eventuallyPublished"] }],
  invariants: [
    { id: "eventuallyPublished", kind: "liveness", label: label("Event published", "Event được publish") },
    { id: "ledgerBalanced", kind: "safety", label: label("Ledger balanced", "Sổ cái cân") },
  ],
  defaultFaults: { crashAfterDbCommit: true },
  presets: { break: [], fix: ["outbox"] },
  async run({ seed, guards, faults }) {
    const result = await runOutboxScenario({
      ...CH06_BREAK_IT_CONFIG,
      seed,
      outboxEnabled: guards.has("outbox"),
      crashAfterDbCommit: Boolean(faults.crashAfterDbCommit ?? true),
    });
    return traceOf(this.id, seed, [...guards], {
      events: result.events,
      invariants: result.invariants,
      metrics: result.metrics,
      frames: result.frames,
    });
  },
};

const ch07: ScenarioDefinition = {
  id: "ch07-bank-timeout",
  topology: topo(
    [
      { id: "client", label: label("Customer", "Khách"), kind: "actor", pos: [0, 1], posMobile: [0, 0] },
      { id: "api", label: label("App server", "Máy chủ ứng dụng"), kind: "service", pos: [1, 1], posMobile: [0, 1] },
      { id: "bank", label: label("Acme Bank server", "Máy chủ Acme Bank"), kind: "external", pos: [2, 1], posMobile: [0, 2] },
      { id: "poller", label: label("Status check", "Hỏi trạng thái"), kind: "service", pos: [2, 0], posMobile: [0, 3], guard: "statusPoll" },
      { id: "webhook", label: label("Bank news", "Tin ngân hàng"), kind: "service", pos: [2, 2], posMobile: [0, 4] },
      { id: "ledger", label: label("Ledger", "Sổ cái"), kind: "store", pos: [1, 0], posMobile: [0, 5] },
    ],
    [
      { id: "c", from: "client", to: "api" },
      { id: "b", from: "api", to: "bank" },
      { id: "p", from: "poller", to: "bank", guard: "statusPoll" },
      { id: "w", from: "bank", to: "webhook" },
      { id: "l", from: "api", to: "ledger" },
    ],
  ),
  guards: [
    { id: "statusPoll", label: label("Status polling", "Poll trạng thái"), protects: ["noStuckUnknown"] },
    { id: "webhookDedup", label: label("Webhook dedup", "Chống webhook trùng"), protects: ["noDoubleCharge"] },
  ],
  invariants: [
    { id: "noDoubleCharge", kind: "safety", label: label("No double charge", "Không trừ hai lần") },
    { id: "noStuckUnknown", kind: "liveness", label: label("Leaves unknown", "Thoát trạng thái chưa biết") },
    { id: "ledgerBalanced", kind: "safety", label: label("Ledger balanced", "Sổ cái cân") },
  ],
  defaultFaults: { webhookDuplicates: 3 },
  presets: { break: [], fix: ["statusPoll", "webhookDedup"] },
  async run({ seed, guards, faults }) {
    const result = await runBankTimeoutScenario({
      ...CH07_BREAK_IT_CONFIG,
      seed,
      statusPollingEnabled: guards.has("statusPoll"),
      webhookDedupEnabled: guards.has("webhookDedup"),
      webhookDuplicates: Number(faults.webhookDuplicates ?? 3),
    });
    return traceOf(this.id, seed, [...guards], {
      events: result.events,
      invariants: result.invariants,
      metrics: {
        finalStatus: result.metrics.finalStatus,
        ledgerDebitsForPayment: result.metrics.ledgerDebitsForPayment,
        webhooksProcessed: result.metrics.webhooksProcessed,
      },
      frames: result.frames,
    });
  },
};

const ch09: ScenarioDefinition = {
  id: "ch09-settlement",
  topology: topo(
    [
      { id: "client", label: label("Customer", "Khách"), kind: "actor", pos: [0, 1], posMobile: [0, 0] },
      { id: "api", label: label("App server", "Máy chủ ứng dụng"), kind: "service", pos: [1, 1], posMobile: [0, 1] },
      { id: "ledger", label: label("Ledger", "Sổ cái"), kind: "store", pos: [2, 1], posMobile: [0, 2] },
    ],
    [
      { id: "c", from: "client", to: "api" },
      { id: "l", from: "api", to: "ledger" },
    ],
  ),
  guards: [{ id: "feeNetting", label: label("Fee netting", "Đối trừ phí"), protects: ["merchantNetCorrect"] }],
  invariants: [
    { id: "merchantNetCorrect", kind: "safety", label: label("Merchant net", "Net merchant đúng") },
    { id: "moneyConserved", kind: "safety", label: label("Money conserved", "Tiền được bảo toàn") },
  ],
  defaultFaults: {},
  presets: { break: [], fix: ["feeNetting"] },
  async run({ seed, guards }) {
    const result = await runSettlementScenario({
      ...CH09_BREAK_IT_CONFIG,
      seed,
      correctNetting: guards.has("feeNetting"),
    });
    return traceOf(this.id, seed, [...guards], {
      events: result.events,
      invariants: result.invariants,
      metrics: result.metrics,
      frames: result.frames,
    });
  },
};

const ch10: ScenarioDefinition = {
  id: "ch10-fraud",
  topology: topo(
    [
      { id: "client", label: label("Card tester", "Người thử thẻ"), kind: "actor", pos: [0, 1], posMobile: [0, 0] },
      { id: "risk", label: label("Risk check", "Bộ kiểm rủi ro"), kind: "service", pos: [1, 1], posMobile: [0, 1] },
      { id: "api", label: label("App server", "Máy chủ ứng dụng"), kind: "service", pos: [2, 1], posMobile: [0, 2] },
    ],
    [
      { id: "c", from: "client", to: "risk" },
      { id: "a", from: "risk", to: "api" },
    ],
  ),
  guards: [
    { id: "velocityRule", label: label("Velocity rule", "Luật velocity"), protects: ["fraudCaught"] },
    { id: "amountCap", label: label("Amount cap", "Hạn mức số tiền"), protects: ["fraudCaught"] },
  ],
  invariants: [{ id: "fraudCaught", kind: "liveness", label: label("Fraud caught", "Chặn được gian lận") }],
  defaultFaults: {},
  presets: { break: [], fix: ["velocityRule", "amountCap"] },
  async run({ seed, guards }) {
    const result = await runFraudScenario({
      ...CH10_BREAK_IT_CONFIG,
      seed,
      rulesEnabled: guards.has("velocityRule") || guards.has("amountCap"),
      velocityEnabled: guards.has("velocityRule"),
      amountCapEnabled: guards.has("amountCap"),
    });
    return traceOf(this.id, seed, [...guards], {
      events: result.events,
      invariants: result.invariants,
      metrics: result.metrics,
      frames: result.frames,
    });
  },
};

const ch12: ScenarioDefinition = {
  id: "ch12-chaos",
  topology: topo(
    [
      { id: "client", label: label("Customer", "Khách"), kind: "actor", pos: [0, 1], posMobile: [0, 0] },
      { id: "api", label: label("App server", "Máy chủ ứng dụng"), kind: "service", pos: [1, 1], posMobile: [0, 1] },
      { id: "idemStore", label: label("Payment names", "Tên lần trả"), kind: "store", pos: [1, 0], posMobile: [0, 2], guard: "idemKey" },
      { id: "bank", label: label("Acme Bank server", "Máy chủ Acme Bank"), kind: "external", pos: [2, 0], posMobile: [0, 3] },
      { id: "ledger", label: label("Ledger", "Sổ cái"), kind: "store", pos: [2, 1], posMobile: [0, 4] },
    ],
    [
      { id: "c", from: "client", to: "api" },
      { id: "i", from: "api", to: "idemStore", guard: "idemKey" },
      { id: "w", from: "bank", to: "api" },
      { id: "l", from: "api", to: "ledger" },
    ],
  ),
  guards: [
    { id: "idemKey", label: label("Idempotency-Key", "Idempotency-Key"), protects: ["noDoubleCharge"] },
    { id: "webhookDedup", label: label("Webhook dedup", "Chống webhook trùng"), protects: ["noDoubleCharge"] },
  ],
  invariants: [
    { id: "noDoubleCharge", kind: "safety", label: label("No double charge", "Không trừ hai lần") },
    { id: "moneyConserved", kind: "safety", label: label("Money conserved", "Tiền được bảo toàn") },
    { id: "ledgerBalanced", kind: "safety", label: label("Ledger balanced", "Sổ cái cân") },
  ],
  defaultFaults: { clientRetries: 3, webhookDuplicates: 2 },
  presets: { break: [], fix: ["idemKey", "webhookDedup"] },
  async run({ seed, guards, faults }) {
    const result = await runChaosScenario({
      ...CH12_BREAK_IT_CONFIG,
      seed,
      defensesEnabled: guards.has("idemKey") && guards.has("webhookDedup"),
      idemKey: guards.has("idemKey"),
      webhookDedup: guards.has("webhookDedup"),
      clientRetries: Number(faults.clientRetries ?? 3),
      webhookDuplicates: Number(faults.webhookDuplicates ?? 2),
    });
    return traceOf(this.id, seed, [...guards], {
      events: result.events,
      invariants: result.invariants,
      metrics: result.metrics,
      frames: result.frames,
    });
  },
};

const ALL: ScenarioDefinition[] = [ch00, ch04, ch05, ch06, ch07, ch09, ch10, ch12];

export function getScenario(id: string): ScenarioDefinition {
  const found = ALL.find((s) => s.id === id);
  if (!found) throw new Error(`unknown scenario ${id}`);
  return found;
}

export function listScenarios(): ScenarioDefinition[] {
  return ALL;
}

export async function runScenario(
  id: string,
  guards: readonly GuardId[],
  faults?: Record<string, number | boolean>,
  seed?: number,
): Promise<ScenarioTrace> {
  const scenario = getScenario(id);
  return scenario.run({
    seed: seed ?? 1,
    guards: new Set(guards),
    faults: { ...scenario.defaultFaults, ...faults },
  });
}
