import type { GuardId, InvariantId, NodeId, SimEvent } from "./event-log.js";
import type { Frame } from "./simulator.js";
import type { InvariantResult } from "./simulator.js";

export type I18n = { en: string; vi: string };

export interface Topology {
  nodes: Array<{
    id: NodeId;
    label: I18n;
    kind: "actor" | "service" | "store" | "external";
    pos: [number, number];
    posMobile?: [number, number];
    guard?: GuardId;
  }>;
  edges: Array<{ id: string; from: NodeId; to: NodeId; guard?: GuardId }>;
  zones?: Array<{ id: string; label: I18n; nodes: NodeId[] }>;
}

export interface GuardDef {
  id: GuardId;
  label: I18n;
  protects: InvariantId[];
  requires?: GuardId[];
  exclusiveWith?: GuardId[];
  cost?: I18n;
}

export interface ScenarioTrace {
  scenarioId: string;
  seed: number;
  guards: GuardId[];
  frames: Frame[];
  final: InvariantResult[];
  firstViolation?: { invariant: InvariantId; seq: number; node?: NodeId };
  metrics: Record<string, number | string | boolean>;
  events: SimEvent[];
}

export interface ScenarioDefinition<TFaults = Record<string, number | boolean>> {
  id: string;
  topology: Topology;
  guards: GuardDef[];
  invariants: Array<{ id: InvariantId; kind: "safety" | "liveness"; label: I18n }>;
  defaultFaults: TFaults;
  presets: Record<string, GuardId[]>;
  run(input: {
    seed: number;
    guards: ReadonlySet<GuardId>;
    faults: TFaults;
  }): Promise<ScenarioTrace>;
}
