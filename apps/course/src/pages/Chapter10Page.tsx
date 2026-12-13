import { useCallback, useState } from "react";
import {
  runFraudScenario,
  CH10_BREAK_IT_CONFIG,
  CH10_FIX_IT_CONFIG,
  type FraudScenarioResult,
} from "@payment/sim-engine";
import { BreakFixPanel, EventTimeline, InvariantBar } from "@payment/ui-kit";
import { ChapterShell } from "../components/ChapterShell";

export function Chapter10Page() {
  const [rulesOn, setRulesOn] = useState(false);
  const [result, setResult] = useState<FraudScenarioResult | null>(null);
  const [running, setRunning] = useState(false);

  const run = useCallback(async (breakIt: boolean) => {
    setRunning(true);
    setResult(await runFraudScenario(breakIt ? CH10_BREAK_IT_CONFIG : CH10_FIX_IT_CONFIG));
    setRulesOn(!breakIt);
    setRunning(false);
  }, []);

  return (
    <ChapterShell slug="10-fraud">
      <BreakFixPanel
        seed={CH10_BREAK_IT_CONFIG.seed}
        toggleLabel="Velocity + amount cap rules"
        toggleChecked={rulesOn}
        onToggleChange={setRulesOn}
        breakLabel="🔨 Break it (no rules)"
        fixLabel="🛠 Fix it (rules on)"
        onRunBreakIt={() => run(true)}
        onRunFixIt={() => run(false)}
        running={running}
      />
      {result && (
        <>
          <section className="lesson-section">
            <InvariantBar results={result.invariants} />
            <div className="metrics">
              approved={result.metrics.approved} · blocked={result.metrics.blocked}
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