import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import {
  runNaiveTransferScenario,
  CH00_BREAK_IT_CONFIG,
  CH00_FIX_IT_CONFIG,
  type NaiveTransferScenarioResult,
} from "@payment/sim-engine";
import { BreakFixPanel, EventTimeline, InvariantBar } from "@payment/ui-kit";

export function Chapter00Page() {
  const [useFixStack, setUseFixStack] = useState(false);
  const [result, setResult] = useState<NaiveTransferScenarioResult | null>(null);
  const [running, setRunning] = useState(false);

  const run = useCallback(async (breakIt: boolean) => {
    setRunning(true);
    const config = breakIt ? CH00_BREAK_IT_CONFIG : CH00_FIX_IT_CONFIG;
    setResult(await runNaiveTransferScenario(config));
    setUseFixStack(!breakIt);
    setRunning(false);
  }, []);

  return (
    <div className="layout">
      <nav className="site-nav">
        <Link to="/en">Home</Link>
        <span>Chapter 0</span>
      </nav>
      <h1>Why payments are hard</h1>
      <p className="lead">
        Hook: PayX stores balances as mutable columns. Double-tap Pay or a crash between debit and
        credit—and <code>moneyConserved</code> breaks.
      </p>

      <section className="lesson-section">
        <h2>Simulation</h2>
        <BreakFixPanel
          seed={CH00_BREAK_IT_CONFIG.seed}
          toggleLabel="Use double-entry ledger + single-flight guard"
          toggleChecked={useFixStack}
          onToggleChange={setUseFixStack}
          breakLabel="🔨 Break it (naive wallet)"
          fixLabel="🛠 Fix it (ledger)"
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
              transfers={result.metrics.completedTransfers} · client=
              {result.metrics.clientBalance} · merchant={result.metrics.merchantBalance}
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