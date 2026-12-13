import { useCallback, useState } from "react";
import {
  runConcurrencyScenario,
  CH05_BREAK_IT_CONFIG,
  CH05_FIX_IT_CONFIG,
  type ConcurrencyScenarioResult,
} from "@payment/sim-engine";
import { BreakFixPanel, EventTimeline, InvariantBar } from "@payment/ui-kit";
import { ChapterShell } from "../components/ChapterShell";

export function Chapter05Page() {
  const [useLock, setUseLock] = useState(false);
  const [result, setResult] = useState<ConcurrencyScenarioResult | null>(null);
  const [running, setRunning] = useState(false);

  const run = useCallback(async (breakIt: boolean) => {
    setRunning(true);
    const cfg = breakIt ? CH05_BREAK_IT_CONFIG : CH05_FIX_IT_CONFIG;
    setResult(await runConcurrencyScenario(cfg));
    setUseLock(!breakIt);
    setRunning(false);
  }, []);

  return (
    <ChapterShell slug="05-concurrency">
      <BreakFixPanel
        seed={CH05_BREAK_IT_CONFIG.seed}
        toggleLabel="Serialize withdrawals (row lock)"
        toggleChecked={useLock}
        onToggleChange={setUseLock}
        breakLabel="🔨 Break it (stale read)"
        fixLabel="🛠 Fix it (FOR UPDATE)"
        onRunBreakIt={() => run(true)}
        onRunFixIt={() => run(false)}
        running={running}
      />
      {result && (
        <>
          <section className="lesson-section">
            <InvariantBar results={result.invariants} />
            <div className="metrics">
              ok_withdrawals={result.metrics.successfulWithdrawals} · ending_balance=
              {result.metrics.endingBalance}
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