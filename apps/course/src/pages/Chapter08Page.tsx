import { useMemo, useState } from "react";
import {
  CH08_PUZZLE_LINES,
  buildDefaultMismatches,
  scoreReconciliation,
  type MismatchKind,
} from "@payment/sim-engine";
import { InvariantBar, ReconciliationPanel } from "@payment/ui-kit";
import { ChapterShell } from "../components/ChapterShell";

export function Chapter08Page() {
  const mismatches = useMemo(() => buildDefaultMismatches(), []);
  const [picks, setPicks] = useState<Record<string, MismatchKind | undefined>>({});
  const [graded, setGraded] = useState(false);

  const score = graded ? scoreReconciliation(picks as Record<string, MismatchKind>) : undefined;

  const invariants = [
    {
      name: "reconciliationComplete",
      ok: graded && score?.correct === score?.total,
      message:
        graded && score
          ? `${score.correct}/${score.total} mismatches classified`
          : "Grade to check invariants",
      at: 0,
    },
  ];

  return (
    <ChapterShell slug="08-reconciliation">
      <InvariantBar results={invariants} />
      <section className="lesson-section">
        <ReconciliationPanel
          lines={CH08_PUZZLE_LINES}
          mismatches={mismatches}
          picks={picks}
          onPick={(id, kind) => setPicks((p) => ({ ...p, [id]: kind }))}
          score={score}
        />
        <button
          type="button"
          className="psi-btn psi-btn-primary"
          style={{ marginTop: "1rem" }}
          onClick={() => setGraded(true)}
        >
          Grade
        </button>
      </section>
    </ChapterShell>
  );
}