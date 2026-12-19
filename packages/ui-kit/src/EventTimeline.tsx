import type { SimEvent } from "@payment/sim-engine";

export interface EventTimelineProps {
  events: SimEvent[];
  /** Show only scenario-relevant types (hide noisy scheduler logs). */
  filterNoise?: boolean;
  currentSeq?: number;
  onSeek?: (seq: number) => void;
}

const NOISE: Set<SimEvent["type"]> = new Set(["scheduled"]);

export function EventTimeline({ events, filterNoise = true, currentSeq, onSeek }: EventTimelineProps) {
  const shown = filterNoise ? events.filter((e) => !NOISE.has(e.type)) : events;
  return (
    <ul className="psi-timeline">
      {shown.map((e, i) => (
        <li
          key={`${e.time}-${e.type}-${i}`}
          className={e.seq === currentSeq ? "current" : ""}
          onClick={() => e.seq && onSeek?.(e.seq)}
        >
          <strong>t={e.time}</strong> [{e.type}] {e.actor ? `${e.actor}: ` : ""}
          {e.message}
        </li>
      ))}
    </ul>
  );
}