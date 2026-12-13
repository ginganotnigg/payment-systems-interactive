import { useCallback, useState } from "react";
import {
  runIdempotencyScenario,
  CH04_BREAK_IT_CONFIG,
  CH04_FIX_IT_CONFIG,
  type IdempotencyScenarioResult,
} from "@payment/sim-engine";
import { EventTimeline, InvariantBar, SimulationControls } from "@payment/ui-kit";
import { ChapterShell } from "../components/ChapterShell";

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
    <ChapterShell slug="04-idempotency">
      <section className="lesson-section">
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
            <InvariantBar results={result.invariants} />
            <div className="metrics">
              charges={result.metrics.chargeCount} · idempotency_hits=
              {result.metrics.idempotencyHits} · client_balance=
              {result.metrics.clientAccountBalance} minor units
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