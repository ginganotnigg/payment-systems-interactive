import type { MismatchKind, StatementLine } from "@payment/sim-engine";

const KINDS: MismatchKind[] = [
  "missing_in_bank",
  "missing_in_ledger",
  "amount_diff",
  "duplicate",
];

const KIND_LABEL: Record<MismatchKind, { en: string; vi: string }> = {
  missing_in_bank: { en: "Only on the ledger", vi: "Chỉ có trên sổ" },
  missing_in_ledger: { en: "Only on the bank statement", vi: "Chỉ có trên sao kê" },
  amount_diff: { en: "Amounts differ", vi: "Số tiền khác nhau" },
  duplicate: { en: "Duplicate line", vi: "Dòng trùng" },
};

const SOURCE_LABEL = {
  ledger: { en: "Ledger", vi: "Sổ" },
  bank: { en: "Bank", vi: "Ngân hàng" },
} as const;

export interface ReconciliationPanelProps {
  lines: StatementLine[];
  mismatches: Array<{ id: string; detail: string }>;
  picks: Record<string, MismatchKind | undefined>;
  locale?: "en" | "vi";
  onPick: (id: string, kind: MismatchKind) => void;
  score?: { correct: number; total: number };
}

export function ReconciliationPanel({
  lines,
  mismatches,
  picks,
  locale = "en",
  onPick,
  score,
}: ReconciliationPanelProps) {
  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <div className="psi-panel">
        <table className="psi-ledger-table">
          <thead>
            <tr>
              <th>{locale === "vi" ? "Nguồn" : "Source"}</th>
              <th>{locale === "vi" ? "Mã" : "Ref"}</th>
              <th style={{ textAlign: "right" }}>{locale === "vi" ? "Số tiền" : "Amount"}</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l) => (
              <tr key={l.id}>
                <td>{SOURCE_LABEL[l.source][locale]}</td>
                <td>{l.ref}</td>
                <td style={{ textAlign: "right" }}>{l.amountMinor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="psi-panel">
        <h3 style={{ margin: "0 0 0.75rem", fontSize: "0.95rem" }}>
          {locale === "vi" ? "Phân loại chỗ lệch" : "Classify mismatches"}
        </h3>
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
              <option value="">{locale === "vi" ? "— chọn —" : "— pick —"}</option>
              {KINDS.map((k) => (
                <option key={k} value={k}>
                  {KIND_LABEL[k][locale]}
                </option>
              ))}
            </select>
          </div>
        ))}
        {score && (
          <p style={{ fontFamily: "var(--psi-mono)", fontSize: "0.8125rem" }}>
            {locale === "vi" ? "Điểm" : "Score"}: {score.correct}/{score.total}
          </p>
        )}
      </div>
    </div>
  );
}
