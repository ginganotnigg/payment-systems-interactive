import { useCallback, useState } from "react";
import {
  runOutboxScenario,
  CH06_BREAK_IT_CONFIG,
  CH06_FIX_IT_CONFIG,
  type OutboxScenarioResult,
} from "@payment/sim-engine";
import { BreakFixPanel, EventTimeline, InvariantBar } from "@payment/ui-kit";
import { ChapterShell } from "../components/ChapterShell";

export function Chapter06Page() {
  const [outboxOn, setOutboxOn] = useState(false);
  const [result, setResult] = useState<OutboxScenarioResult | null>(null);
  const [running, setRunning] = useState(false);

  const run = useCallback(async (breakIt: boolean) => {
    setRunning(true);
    const cfg = breakIt ? CH06_BREAK_IT_CONFIG : CH06_FIX_IT_CONFIG;
    setResult(await runOutboxScenario(cfg));
    setOutboxOn(!breakIt);
    setRunning(false);
  }, []);

  return (
    <ChapterShell slug="06-outbox">
      <BreakFixPanel
        seed={CH06_BREAK_IT_CONFIG.seed}
        toggleLabel="Transactional outbox + async relay"
        toggleChecked={outboxOn}
        onToggleChange={setOutboxOn}
        breakLabel="🔨 Break it (inline publish)"
        fixLabel="🛠 Fix it (outbox)"
        onRunBreakIt={() => run(true)}
        onRunFixIt={() => run(false)}
        running={running}
      />
      {result && (
        <>
          <section className="lesson-section">
            <InvariantBar results={result.invariants} />
            <div className="metrics">
              db={result.metrics.dbCommitted ? "yes" : "no"} · published=
              {result.metrics.eventPublished ? "yes" : "no"} · downstream=
              {result.metrics.downstreamProcessed ? "yes" : "no"}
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