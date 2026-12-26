import type { ReactNode } from "react";

export interface SimulationControlsProps {
  idempotencyEnabled: boolean;
  onIdempotencyChange: (v: boolean) => void;
  seed: number;
  onRunBreakIt: () => void;
  onRunFixIt: () => void;
  running?: boolean;
  children?: ReactNode;
}

export function SimulationControls({
  idempotencyEnabled,
  onIdempotencyChange,
  seed,
  onRunBreakIt,
  onRunFixIt,
  running,
  children,
}: SimulationControlsProps) {
  return (
    <div className="psi-panel">
      <label className="psi-toggle">
        <input
          type="checkbox"
          checked={idempotencyEnabled}
          onChange={(e) => onIdempotencyChange(e.target.checked)}
        />
        Idempotency enabled (app server stores key → response)
      </label>
      <p style={{ fontSize: "0.875rem", color: "var(--psi-muted)", margin: "0.75rem 0" }}>
        Seed <code>{seed}</code> — same seed for Break it / Fix it comparison.
      </p>
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        <button type="button" className="psi-btn" onClick={onRunBreakIt} disabled={running}>
          🔨 Break it (idempotency off)
        </button>
        <button type="button" className="psi-btn psi-btn-primary" onClick={onRunFixIt} disabled={running}>
          🛠 Fix it (idempotency on)
        </button>
      </div>
      {children}
    </div>
  );
}