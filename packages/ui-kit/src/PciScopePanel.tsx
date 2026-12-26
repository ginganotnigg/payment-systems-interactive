import type { DataElement } from "@payment/sim-engine";

export interface PciScopePanelProps {
  elements: DataElement[];
  inScope: boolean;
  notes: string;
  onToggle: (element: DataElement, on: boolean) => void;
}

const OPTIONS: DataElement[] = ["pan", "cvv", "expiry", "token", "merchant_id"];

export function PciScopePanel({ elements, inScope, notes, onToggle }: PciScopePanelProps) {
  return (
    <div className="psi-panel">
      <p style={{ fontSize: "0.875rem", marginTop: 0 }}>
        Scope:{" "}
        <strong style={{ color: inScope ? "var(--psi-fail)" : "var(--psi-ok)" }}>
          {inScope ? "PAN flows through your app server" : "Token-only path"}
        </strong>
      </p>
      <p style={{ fontSize: "0.8125rem", color: "var(--psi-muted)" }}>{notes}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "0.75rem" }}>
        {OPTIONS.map((el) => (
          <label key={el} className="psi-toggle">
            <input
              type="checkbox"
              checked={elements.includes(el)}
              onChange={(e) => onToggle(el, e.target.checked)}
            />
            {el}
          </label>
        ))}
      </div>
    </div>
  );
}