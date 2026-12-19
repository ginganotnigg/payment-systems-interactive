import { VirtualClock } from "./clock.js";
import { EventLog, type InvariantId, type NodeId, type SimEvent } from "./event-log.js";
import { createRng, type Rng } from "./rng.js";
import { Scheduler } from "./scheduler.js";

export interface InvariantResult {
  name: string;
  ok: boolean;
  message: string;
  at: number;
}

export type InvariantChecker = (ctx: SimulatorContext) => InvariantResult;

export interface SimulatorContext {
  clock: VirtualClock;
  rng: Rng;
  log: EventLog;
  state: Map<string, unknown>;
}

export interface CreateSimulatorOptions {
  seed?: number;
  startTime?: number;
}

export interface Frame {
  seq: number;
  time: number;
  event: SimEvent;
  balances: Record<string, number>;
  invariants: Record<string, { ok: boolean; message: string }>;
}

const LIVENESS = new Set(["eventuallyPublished", "noStuckUnknown", "fraudCaught"]);

export class Simulator {
  readonly clock: VirtualClock;
  readonly rng: Rng;
  readonly log: EventLog;
  readonly scheduler: Scheduler;
  readonly state: Map<string, unknown>;
  private checkers: InvariantChecker[] = [];
  private frames: Frame[] = [];
  firstViolation?: { invariant: InvariantId; seq: number; node?: NodeId };

  constructor(options: CreateSimulatorOptions = {}) {
    const seed = options.seed ?? 42;
    this.clock = new VirtualClock();
    this.clock.reset(options.startTime ?? 0);
    this.rng = createRng(seed);
    this.log = new EventLog();
    this.log.subscribe((event) => this.recordFrame(event));
    this.scheduler = new Scheduler(this.clock, this.log);
    this.state = new Map();
    this.state.set("seed", seed);
  }

  get context(): SimulatorContext {
    return {
      clock: this.clock,
      rng: this.rng,
      log: this.log,
      state: this.state,
    };
  }

  registerInvariant(checker: InvariantChecker): void {
    this.checkers.push(checker);
  }

  getFrames(): Frame[] {
    return this.frames;
  }

  private recordFrame(event: SimEvent): void {
    if (event.type === "invariant.check" || event.type === "scheduled") return;
    const invariants: Frame["invariants"] = {};
    const ctx = this.context;
    for (const checker of this.checkers) {
      const result = checker(ctx);
      invariants[result.name] = { ok: result.ok, message: result.message };
      if (!result.ok && !LIVENESS.has(result.name) && !this.firstViolation) {
        this.firstViolation = {
          invariant: result.name,
          seq: event.seq ?? 0,
          node: event.to ?? event.from,
        };
      }
    }
    const ledger = this.state.get("ledger") as { snapshotBalances?: () => Record<string, number> } | undefined;
    const naive = this.state.get("naive") as { snapshotBalances?: () => Record<string, number> } | undefined;
    const ledgerBalances = ledger?.snapshotBalances?.() ?? {};
    const balances = Object.keys(ledgerBalances).length > 0 ? ledgerBalances : (naive?.snapshotBalances?.() ?? {});
    this.frames.push({
      seq: event.seq ?? this.frames.length + 1,
      time: event.time,
      event,
      balances,
      invariants,
    });
  }

  checkInvariants(): InvariantResult[] {
    const ctx = this.context;
    const at = this.clock.now;
    return this.checkers.map((checker) => {
      const result = checker(ctx);
      this.log.append(
        {
          type: "invariant.check",
          message: `${result.name}: ${result.ok ? "OK" : "FAIL"} — ${result.message}`,
          payload: { name: result.name, ok: result.ok },
        },
        at,
      );
      return { ...result, at };
    });
  }
}

export function createSimulator(options?: CreateSimulatorOptions): Simulator {
  return new Simulator(options);
}

export function snapshotRun(sim: Simulator): {
  frames: Frame[];
  firstViolation?: Simulator["firstViolation"];
} {
  return { frames: sim.getFrames(), firstViolation: sim.firstViolation };
}