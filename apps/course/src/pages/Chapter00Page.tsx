import { useCallback, useState } from "react";
import {
  runNaiveTransferScenario,
  CH00_BREAK_IT_CONFIG,
  CH00_FIX_IT_CONFIG,
  type NaiveTransferScenarioResult,
} from "@payment/sim-engine";
import { BreakFixPanel, EventTimeline, InvariantBar } from "@payment/ui-kit";
import { ChapterShell } from "../components/ChapterShell";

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
    <ChapterShell slug="00-why-payments">
      <section className="lesson-section">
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
            <InvariantBar results={result.invariants} />
            <div className="metrics">
              transfers={result.metrics.completedTransfers} · client=
              {result.metrics.clientBalance} · merchant={result.metrics.merchantBalance}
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