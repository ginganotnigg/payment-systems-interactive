import { useState } from "react";
import { transition, type PaymentAction, type PaymentState } from "@payment/sim-engine";
import { InvariantBar, PaymentStatePanel } from "@payment/ui-kit";
import { ChapterShell } from "../components/ChapterShell";

export function Chapter03Page() {
  const [state, setState] = useState<PaymentState>("created");
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);

  const onAction = (action: PaymentAction) => {
    const r = transition(state, action);
    if (!r.ok) {
      setError(r.error);
      return;
    }
    setError(null);
    setState(r.state);
    setHistory((h) => [...h, `${action} → ${r.state}`]);
  };

  const invariants = [
    {
      name: "stateTransitionsValid",
      ok: !error,
      message: error ?? `legal path; now at ${state}`,
      at: 0,
    },
  ];

  return (
    <ChapterShell slug="03-lifecycle">
      <InvariantBar results={invariants} />
      <section className="lesson-section">
        <PaymentStatePanel state={state} lastError={error} onAction={onAction} />
      </section>
      {history.length > 0 && (
        <section className="lesson-section">
          <h2>History</h2>
          <ul className="psi-timeline">
            {history.map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ul>
        </section>
      )}
    </ChapterShell>
  );
}