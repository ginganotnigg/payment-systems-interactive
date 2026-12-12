import { VirtualClock } from "./clock.js";
import { EventLog } from "./event-log.js";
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

export class Simulator {
  readonly clock: VirtualClock;
  readonly rng: Rng;
  readonly log: EventLog;
  readonly scheduler: Scheduler;
  readonly state: Map<string, unknown>;
  private checkers: InvariantChecker[] = [];

  constructor(options: CreateSimulatorOptions = {}) {
    const seed = options.seed ?? 42;
    this.clock = new VirtualClock();
    this.clock.reset(options.startTime ?? 0);
    this.rng = createRng(seed);
    this.log = new EventLog();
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