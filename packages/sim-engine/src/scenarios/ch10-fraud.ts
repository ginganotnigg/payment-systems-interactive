import { createSimulator, snapshotRun } from "../core/simulator.js";
import { amountCapRule, runRules, velocityRule, type FraudTxn } from "../fraud/rules.js";
import type { SimEvent } from "../core/event-log.js";
import type { Frame, InvariantResult } from "../core/simulator.js";

export interface FraudScenarioConfig {
  seed: number;
  rulesEnabled: boolean;
  velocityEnabled?: boolean;
  amountCapEnabled?: boolean;
}

export interface FraudScenarioResult {
  config: FraudScenarioConfig;
  events: SimEvent[];
  invariants: InvariantResult[];
  metrics: {
    approved: number;
    blocked: number;
  };
  frames: Frame[];
  firstViolation?: { invariant: string; seq: number; node?: string };
}

const BURST: FraudTxn[] = [
  { id: "t1", userId: "u1", amountMinor: 5000, at: 0 },
  { id: "t2", userId: "u1", amountMinor: 4500, at: 100 },
  { id: "t3", userId: "u1", amountMinor: 4800, at: 200 },
  { id: "t4", userId: "u1", amountMinor: 4900, at: 300 },
];

export async function runFraudScenario(config: FraudScenarioConfig): Promise<FraudScenarioResult> {
  const sim = createSimulator({ seed: config.seed });
  const velocityOn = config.velocityEnabled ?? config.rulesEnabled;
  const capOn = config.amountCapEnabled ?? config.rulesEnabled;
  const rules = [
    ...(velocityOn ? [velocityRule(3, 500)] : []),
    ...(capOn ? [amountCapRule(6000)] : []),
  ];
  const anyRule = rules.length > 0;

  const history: FraudTxn[] = [];
  let approved = 0;
  let blocked = 0;

  sim.registerInvariant(() => {
    const ok = anyRule ? blocked >= 1 : false;
    return {
      name: "fraudCaught",
      ok,
      message: ok ? "high velocity attempt blocked" : "fraud burst fully approved (no rules)",
      at: sim.clock.now,
    };
  });

  sim.log.append(
    { type: "scenario.start", message: "Chapter 10: Fraud rules", payload: { ...config } },
    0,
  );

  for (const txn of BURST) {
    sim.scheduler.schedule(txn.at, () => {
      const decision = runRules(txn, history, rules);
      history.push(txn);
      if (decision.allow) {
        approved += 1;
        sim.log.append(
          {
            type: "http.response",
            actor: "RiskEngine",
            message: `APPROVE ${txn.id}`,
            payload: { id: txn.id },
          },
          sim.clock.now,
        );
      } else {
        blocked += 1;
        sim.log.append(
          {
            type: "http.response",
            actor: "RiskEngine",
            message: `BLOCK ${txn.id} (${decision.failedRule})`,
            payload: { id: txn.id, rule: decision.failedRule },
          },
          sim.clock.now,
        );
      }
    }, "fraud-check");
  }

  await sim.scheduler.drain();
  const invariants = sim.checkInvariants();
  sim.log.append({ type: "scenario.end", message: "Done" }, sim.clock.now);

  return {
    config,
    events: [...sim.log.getAll()],
    invariants,
    metrics: { approved, blocked },
    ...snapshotRun(sim),
  };
}

export const CH10_BREAK_IT_CONFIG: FraudScenarioConfig = { seed: 1010, rulesEnabled: false };
export const CH10_FIX_IT_CONFIG: FraudScenarioConfig = { seed: 1010, rulesEnabled: true };