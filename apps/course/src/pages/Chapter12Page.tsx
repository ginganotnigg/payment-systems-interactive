import { useCallback, useState } from "react";
import {
  runChaosScenario,
  CH12_BREAK_IT_CONFIG,
  CH12_FIX_IT_CONFIG,
  type ChaosScenarioResult,
} from "@payment/sim-engine";
import { BreakFixPanel, EventTimeline, InvariantBar } from "@payment/ui-kit";
import { ChapterShell } from "../components/ChapterShell";

export function Chapter12Page() {
  const [defenses, setDefenses] = useState(false);
  const [result, setResult] = useState<ChaosScenarioResult | null>(null);
  const [running, setRunning] = useState(false);

  const run = useCallback(async (breakIt: boolean) => {
    setRunning(true);
    setResult(await runChaosScenario(breakIt ? CH12_BREAK_IT_CONFIG : CH12_FIX_IT_CONFIG));
    setDefenses(!breakIt);
    setRunning(false);
  }, []);

  return (
    <ChapterShell slug="12-chaos">
      <BreakFixPanel
        seed={CH12_BREAK_IT_CONFIG.seed}
        toggleLabel="Full defenses (idempotency + webhook dedup)"
        toggleChecked={defenses}
        onToggleChange={setDefenses}
        breakLabel="🔨 Chaos — faults on"
        fixLabel="🛠 Wallet hardened"
        onRunBreakIt={() => run(true)}
        onRunFixIt={() => run(false)}
        running={running}
      />
      {result && (
        <>
          <section className="lesson-section">
            <InvariantBar results={result.invariants} />
            <div className="metrics">
              charges={result.metrics.charges} · idempotency_hits=
              {result.metrics.idempotencyHits} · downstream=
              {result.metrics.downstreamOk ? "ok" : "missing"}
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