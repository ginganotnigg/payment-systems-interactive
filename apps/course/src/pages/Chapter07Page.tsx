import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import {
  runBankTimeoutScenario,
  CH07_BREAK_IT_CONFIG,
  CH07_FIX_IT_CONFIG,
  type BankTimeoutScenarioResult,
} from "@payment/sim-engine";
import { BreakFixPanel, EventTimeline, InvariantBar } from "@payment/ui-kit";

export function Chapter07Page() {
  const [safeMode, setSafeMode] = useState(false);
  const [result, setResult] = useState<BankTimeoutScenarioResult | null>(null);
  const [running, setRunning] = useState(false);

  const run = useCallback(async (breakIt: boolean) => {
    setRunning(true);
    const config = breakIt ? CH07_BREAK_IT_CONFIG : CH07_FIX_IT_CONFIG;
    setResult(await runBankTimeoutScenario(config));
    setSafeMode(!breakIt);
    setRunning(false);
  }, []);

  return (
    <div className="layout">
      <nav className="site-nav">
        <Link to="/en">Home</Link>
        <span>Chapter 7</span>
      </nav>
      <h1>Bank / PSP integration</h1>
      <p className="lead">
        Hook: Acme Bank times out—you do not know if the payment cleared. Late duplicate webhooks
        must not capture twice.
      </p>

      <section className="lesson-section">
        <h2>Simulation</h2>
        <BreakFixPanel
          seed={CH07_BREAK_IT_CONFIG.seed}
          toggleLabel="Status polling after timeout + webhook deduplication"
          toggleChecked={safeMode}
          onToggleChange={setSafeMode}
          breakLabel="🔨 Break it (ignore unknown)"
          fixLabel="🛠 Fix it (poll + dedup)"
          onRunBreakIt={() => run(true)}
          onRunFixIt={() => run(false)}
          running={running}
        />
      </section>

      {result && (
        <>
          <section className="lesson-section">
            <h2>Invariants</h2>
            <InvariantBar results={result.invariants} />
            <div className="metrics">
              status={result.metrics.finalStatus} · captures=
              {result.metrics.ledgerDebitsForPayment} · webhooks_handled=
              {result.metrics.webhooksProcessed}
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
    </div>
  );
}