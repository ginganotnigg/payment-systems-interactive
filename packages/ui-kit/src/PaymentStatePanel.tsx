import { PAYMENT_FLOW, type PaymentAction, type PaymentState } from "@payment/sim-engine";

const ACTIONS: PaymentAction[] = ["authorize", "capture", "settle", "refund", "void"];

export interface PaymentStatePanelProps {
  state: PaymentState;
  lastError: string | null;
  onAction: (action: PaymentAction) => void;
}

export function PaymentStatePanel({ state, lastError, onAction }: PaymentStatePanelProps) {
  return (
    <div className="psi-panel">
      <div className="psi-state-flow">
        {PAYMENT_FLOW.map((s) => (
          <span key={s} className={`psi-state-node ${s === state ? "active" : ""}`}>
            {s}
          </span>
        ))}
      </div>
      <p style={{ fontSize: "0.875rem" }}>
        Current: <strong>{state}</strong>
      </p>
      {lastError && <p style={{ color: "var(--psi-fail)", fontSize: "0.875rem" }}>{lastError}</p>}
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "0.75rem" }}>
        {ACTIONS.map((a) => (
          <button key={a} type="button" className="psi-btn" onClick={() => onAction(a)}>
            {a}
          </button>
        ))}
      </div>
    </div>
  );
}