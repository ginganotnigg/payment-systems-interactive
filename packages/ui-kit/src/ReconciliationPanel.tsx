import type { MismatchKind, StatementLine } from "@payment/sim-engine";

const KINDS: MismatchKind[] = [
  "missing_in_bank",
  "missing_in_ledger",
  "amount_diff",
  "duplicate",
];

export interface ReconciliationPanelProps {
  lines: StatementLine[];
  mismatches: Array<{ id: string; detail: string }>;
  picks: Record<string, MismatchKind | undefined>;
  onPick: (id: string, kind: MismatchKind) => void;
  score?: { correct: number; total: number };
}

export function ReconciliationPanel({
  lines,
  mismatches,
  picks,
  onPick,
  score,
}: ReconciliationPanelProps) {
  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <div className="psi-panel">
        <table className="psi-ledger-table">
          <thead>
            <tr>
              <th>Src</th>
              <th>Ref</th>
              <th style={{ textAlign: "right" }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l) => (
              <tr key={l.id}>
                <td>{l.source}</td>
                <td>{l.ref}</td>
                <td style={{ textAlign: "right" }}>{l.amountMinor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="psi-panel">
        <h3 style={{ margin: "0 0 0.75rem", fontSize: "0.95rem" }}>Classify mismatches</h3>
        {mismatches.map((m) => (
          <div key={m.id} style={{ marginBottom: "0.75rem" }}>
            <div style={{ fontSize: "0.8125rem", marginBottom: "0.35rem" }}>
              <strong>{m.id}</strong>: {m.detail}
            </div>
            <select
              className="psi-input"
              value={picks[m.id] ?? ""}
              onChange={(e) => onPick(m.id, e.target.value as MismatchKind)}
            >
              <option value="">— pick —</option>
              {KINDS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>
        ))}
        {score && (
          <p style={{ fontFamily: "var(--psi-mono)", fontSize: "0.8125rem" }}>
            Score: {score.correct}/{score.total}
          </p>
        )}
      </div>
    </div>
  );
}