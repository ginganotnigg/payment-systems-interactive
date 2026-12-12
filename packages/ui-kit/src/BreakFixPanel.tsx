import type { ReactNode } from "react";

export interface BreakFixPanelProps {
  seed: number;
  toggleLabel: string;
  toggleChecked: boolean;
  onToggleChange: (v: boolean) => void;
  breakLabel: string;
  fixLabel: string;
  onRunBreakIt: () => void;
  onRunFixIt: () => void;
  running?: boolean;
  children?: ReactNode;
}

export function BreakFixPanel({
  seed,
  toggleLabel,
  toggleChecked,
  onToggleChange,
  breakLabel,
  fixLabel,
  onRunBreakIt,
  onRunFixIt,
  running,
  children,
}: BreakFixPanelProps) {
  return (
    <div className="psi-panel">
      <label className="psi-toggle">
        <input type="checkbox" checked={toggleChecked} onChange={(e) => onToggleChange(e.target.checked)} />
        {toggleLabel}
      </label>
      <p style={{ fontSize: "0.875rem", color: "var(--psi-muted)", margin: "0.75rem 0" }}>
        Seed <code>{seed}</code> — same seed for Break it / Fix it.
      </p>
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        <button type="button" className="psi-btn" onClick={onRunBreakIt} disabled={running}>
          {breakLabel}
        </button>
        <button type="button" className="psi-btn psi-btn-primary" onClick={onRunFixIt} disabled={running}>
          {fixLabel}
        </button>
      </div>
      {children}
    </div>
  );
}