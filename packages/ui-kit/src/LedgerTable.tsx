import type { ReactNode } from "react";
import type { LedgerJournal } from "@payment/sim-engine";

export interface LedgerTableProps {
  journals: readonly LedgerJournal[];
  balances: Record<string, number>;
}

export function LedgerTable({ journals, balances }: LedgerTableProps) {
  const accounts = Object.keys(balances).sort();
  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <DIVTable>
        <thead>
          <tr>
            <th>Account</th>
            <th style={{ textAlign: "right" }}>Balance (minor)</th>
          </tr>
        </thead>
        <tbody>
          {accounts.map((a) => (
            <tr key={a}>
              <td>{a}</td>
              <td style={{ textAlign: "right" }}>{balances[a]}</td>
            </tr>
          ))}
        </tbody>
      </DIVTable>
      <DIVTable>
        <thead>
          <tr>
            <th>Journal</th>
            <th>Account</th>
            <th style={{ textAlign: "right" }}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {journals.flatMap((j) =>
            j.lines.map((l, idx) => (
              <tr key={`${j.id}-${idx}`}>
                <td>{j.id}</td>
                <td>{l.account}</td>
                <td style={{ textAlign: "right" }}>{l.amountMinor}</td>
              </tr>
            )),
          )}
        </tbody>
      </DIVTable>
    </div>
  );
}

function DIVTable({ children }: { children: ReactNode }) {
  return (
    <table className="psi-ledger-table">
      {children}
    </table>
  );
}