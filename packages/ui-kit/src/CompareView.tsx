import type { GuardId, ScenarioTrace, Topology } from "@payment/sim-engine";
import { SystemDiagram } from "./diagram/SystemDiagram.js";

export interface CompareViewProps {
  topology: Topology;
  left: { label: string; guards: ReadonlySet<GuardId>; trace: ScenarioTrace | null };
  right: { label: string; guards: ReadonlySet<GuardId>; trace: ScenarioTrace | null };
  seq: number;
  locale: "en" | "vi";
  divergeLabel: string;
}

export function firstDifference(a: ScenarioTrace | null, b: ScenarioTrace | null): number | undefined {
  if (!a || !b) return undefined;
  const limit = Math.min(a.frames.length, b.frames.length);
  for (let i = 0; i < limit; i++) {
    const left = a.frames[i];
    const right = b.frames[i];
    if (!left || !right) break;
    if (left.event.message !== right.event.message || left.event.type !== right.event.type) {
      return left.seq;
    }
  }
  if (a.frames.length !== b.frames.length) {
    return a.frames[limit]?.seq ?? b.frames[limit]?.seq;
  }
  return undefined;
}

export function CompareView({ topology, left, right, seq, locale, divergeLabel }: CompareViewProps) {
  const diverge = firstDifference(left.trace, right.trace);
  return (
    <div className="psi-compare">
      <div>
        <p className="psi-compare-label">{left.label}</p>
        <SystemDiagram topology={topology} guards={left.guards} trace={left.trace} seq={seq} locale={locale} />
      </div>
      <div>
        <p className="psi-compare-label">{right.label}</p>
        <SystemDiagram topology={topology} guards={right.guards} trace={right.trace} seq={seq} locale={locale} />
      </div>
      {diverge != null && (
        <p className="psi-compare-diff">
          {divergeLabel} #{diverge}
        </p>
      )}
    </div>
  );
}
