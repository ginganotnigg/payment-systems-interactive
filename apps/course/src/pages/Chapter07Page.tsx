import { useCallback, useState } from "react";
import {
  runBankTimeoutScenario,
  CH07_BREAK_IT_CONFIG,
  CH07_FIX_IT_CONFIG,
  type BankTimeoutScenarioResult,
} from "@payment/sim-engine";
import { BreakFixPanel, EventTimeline, InvariantBar } from "@payment/ui-kit";
import { ChapterShell } from "../components/ChapterShell";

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
    <ChapterShell slug="07-bank-psp">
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
      {result && (
        <>
          <section className="lesson-section">
            <InvariantBar results={result.invariants} />
            <div className="metrics">
              status={result.metrics.finalStatus} · captures=
              {result.metrics.ledgerDebitsForPayment} · webhooks_handled=
              {result.metrics.webhooksProcessed}
            </div>
          </section>
          <section className="lesson-section">
            <div className="psi-panel">
              <EventTimeline events={result.events} />
            </div>
          </section>
        </>
      )}
    </ChapterShell>
  );
}