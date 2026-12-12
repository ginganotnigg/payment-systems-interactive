import type { InvariantResult } from "@payment/sim-engine";

export interface InvariantBarProps {
  results: InvariantResult[];
}

export function InvariantBar({ results }: InvariantBarProps) {
  return (
    <div className="psi-invariant-bar" role="status" aria-live="polite">
      {results.map((r) => (
        <span
          key={r.name}
          className={`psi-invariant-pill ${r.ok ? "ok" : "fail"}`}
          title={r.message}
        >
          {r.name}: {r.ok ? "✅" : "❌"} {r.message}
        </span>
      ))}
    </div>
  );
}