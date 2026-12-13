import { useCallback, useState } from "react";
import {
  runSettlementScenario,
  CH09_BREAK_IT_CONFIG,
  CH09_FIX_IT_CONFIG,
  type SettlementScenarioResult,
} from "@payment/sim-engine";
import { BreakFixPanel, EventTimeline, InvariantBar } from "@payment/ui-kit";
import { ChapterShell } from "../components/ChapterShell";

export function Chapter09Page() {
  const [fixed, setFixed] = useState(false);
  const [result, setResult] = useState<SettlementScenarioResult | null>(null);
  const [running, setRunning] = useState(false);

  const run = useCallback(async (breakIt: boolean) => {
    setRunning(true);
    setResult(await runSettlementScenario(breakIt ? CH09_BREAK_IT_CONFIG : CH09_FIX_IT_CONFIG));
    setFixed(!breakIt);
    setRunning(false);
  }, []);

  return (
    <ChapterShell slug="09-settlement">
      <BreakFixPanel
        seed={CH09_BREAK_IT_CONFIG.seed}
        toggleLabel="Correct fee netting on settlement"
        toggleChecked={fixed}
        onToggleChange={setFixed}
        breakLabel="🔨 Break it (double fee)"
        fixLabel="🛠 Fix it (netting)"
        onRunBreakIt={() => run(true)}
        onRunFixIt={() => run(false)}
        running={running}
      />
      {result && (
        <>
          <section className="lesson-section">
            <InvariantBar results={result.invariants} />
            <div className="metrics">
              merchant_net={result.metrics.merchantNetMinor} · fee=
              {result.metrics.platformFeeMinor} · refunded=
              {result.metrics.customerRefundedMinor}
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