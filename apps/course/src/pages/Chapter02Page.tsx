import { useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { EventLog, Ledger, type LedgerLine } from "@payment/sim-engine";
import { InvariantBar, LedgerTable } from "@payment/ui-kit";

const START_LINES: LedgerLine[] = [
  { account: "assets:cash", amountMinor: -1000, ref: "opening" },
  { account: "equity", amountMinor: 1000, ref: "opening" },
];

export function Chapter02Page() {
  const [nonce, setNonce] = useState(0);
  const [{ ledger, log }, setSession] = useState(() => {
    const log = new EventLog();
    const ledger = new Ledger(log);
    ledger.postJournal(START_LINES, 0);
    return { ledger, log };
  });

  const [draft, setDraft] = useState<LedgerLine[]>([
    { account: "expense", amountMinor: -200, ref: "manual" },
    { account: "assets:cash", amountMinor: 200, ref: "manual" },
  ]);
  const [error, setError] = useState<string | null>(null);

  const balances = useMemo(() => {
    const accounts = new Set<string>();
    for (const j of ledger.getJournals()) {
      for (const l of j.lines) accounts.add(l.account);
    }
    const out: Record<string, number> = {};
    for (const a of accounts) out[a] = ledger.balance(a);
    return out;
  }, [ledger, nonce]);

  const invariants = useMemo(
    () => [
      {
        name: "ledgerBalanced",
        ok: ledger.totalInvariant() === 0,
        message: `Σ lines = ${ledger.totalInvariant()} (must be 0)`,
        at: 0,
      },
    ],
    [ledger, nonce],
  );

  const reset = useCallback(() => {
    const log = new EventLog();
    const ledger = new Ledger(log);
    ledger.postJournal(START_LINES, 0);
    setSession({ ledger, log });
    setNonce((n) => n + 1);
    setError(null);
  }, []);

  const post = () => {
    const result = ledger.postJournal(draft, ledger.getJournals().length);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(null);
    setNonce((n) => n + 1);
  };

  const setLine = (index: number, field: keyof LedgerLine, value: string) => {
    setDraft((lines) => {
      const next = [...lines];
      const line = { ...next[index]! };
      if (field === "amountMinor") line.amountMinor = Number(value) || 0;
      else line[field] = value;
      next[index] = line;
      return next;
    });
  };

  return (
    <div className="layout">
      <nav className="site-nav">
        <Link to="/en">Home</Link>
        <span>Chapter 2</span>
      </nav>
      <h1>Double-entry ledger</h1>
      <p className="lead">
        Balances are <em>computed</em> from immutable journals. Try posting lines that do not sum to
        zero—the ledger rejects them.
      </p>

      <section className="lesson-section">
        <h2>Ledger Explorer</h2>
        <InvariantBar results={invariants} />
        <div className="psi-panel" style={{ marginTop: "1rem" }}>
          <LedgerTable journals={ledger.getJournals()} balances={balances} />
        </div>
      </section>

      <section className="lesson-section">
        <h2>Post a journal</h2>
        <div className="psi-panel">
          {draft.map((line, i) => (
            <div key={i} style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem", flexWrap: "wrap" }}>
              <input
                className="psi-input"
                value={line.account}
                onChange={(e) => setLine(i, "account", e.target.value)}
                placeholder="account"
              />
              <input
                className="psi-input"
                type="number"
                value={line.amountMinor}
                onChange={(e) => setLine(i, "amountMinor", e.target.value)}
                placeholder="amount (+ credit / − debit)"
              />
            </div>
          ))}
          {error && <p style={{ color: "var(--psi-fail)", fontSize: "0.875rem" }}>{error}</p>}
          <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
            <button type="button" className="psi-btn psi-btn-primary" onClick={post}>
              Post journal
            </button>
            <button type="button" className="psi-btn" onClick={reset}>
              Reset opening entry
            </button>
          </div>
        </div>
        <p style={{ fontSize: "0.875rem", color: "var(--psi-muted)" }}>
          Event log ({log.getAll().length} entries) — flip signs on one line to see rejection.
        </p>
      </section>
    </div>
  );
}