import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import {
  runIdempotencyScenario,
  CH04_BREAK_IT_CONFIG,
  CH04_FIX_IT_CONFIG,
  type IdempotencyScenarioResult,
} from "@payment/sim-engine";
import { EventTimeline, InvariantBar, SimulationControls } from "@payment/ui-kit";

export function Chapter04Page() {
  const [idempotencyEnabled, setIdempotencyEnabled] = useState(false);
  const [result, setResult] = useState<IdempotencyScenarioResult | null>(null);
  const [running, setRunning] = useState(false);

  const run = useCallback(async (breakIt: boolean) => {
    setRunning(true);
    const base = breakIt ? CH04_BREAK_IT_CONFIG : CH04_FIX_IT_CONFIG;
    const config = { ...base, idempotencyEnabled: breakIt ? false : true };
    const out = await runIdempotencyScenario(config);
    setResult(out);
    setIdempotencyEnabled(config.idempotencyEnabled);
    setRunning(false);
  }, []);

  const runCustom = useCallback(async () => {
    setRunning(true);
    const out = await runIdempotencyScenario({
      ...CH04_BREAK_IT_CONFIG,
      idempotencyEnabled,
    });
    setResult(out);
    setRunning(false);
  }, [idempotencyEnabled]);

  return (
    <div className="layout">
      <nav className="site-nav">
        <Link to="/en">Home</Link>
        <span>Chapter 4</span>
      </nav>
      <h1>Idempotency</h1>
      <p className="lead">
        Hook: flaky network → client retries <code>POST /payments</code> with the same idempotency
        key. Without server-side deduplication, Acme Wallet debits twice.
      </p>

      <section className="lesson-section">
        <h2>Simulation</h2>
        <SimulationControls
          idempotencyEnabled={idempotencyEnabled}
          onIdempotencyChange={setIdempotencyEnabled}
          seed={CH04_BREAK_IT_CONFIG.seed}
          onRunBreakIt={() => run(true)}
          onRunFixIt={() => run(false)}
          running={running}
        >
          <button
            type="button"
            className="psi-btn"
            style={{ marginTop: "0.75rem" }}
            onClick={runCustom}
            disabled={running}
          >
            Run with toggle
          </button>
        </SimulationControls>
      </section>

      {result && (
        <>
          <section className="lesson-section">
            <h2>Invariants</h2>
            <InvariantBar results={result.invariants} />
            <div className="metrics">
              charges={result.metrics.chargeCount} · idempotency_hits=
              {result.metrics.idempotencyHits} · client_balance=
              {result.metrics.clientAccountBalance} minor units
            </div>
          </section>
          <section className="lesson-section">
            <h2>Event log</h2>
            <div className="psi-panel">
              <EventTimeline events={result.events} />
            </div>
          </section>
        </>
      )}

      <section className="lesson-section">
        <h2>Takeaway</h2>
        <p>
          Store the idempotency key with the successful response (or in-flight fingerprint). Retries
          must return the same outcome—not run the side effect again.
        </p>
      </section>
    </div>
  );
}