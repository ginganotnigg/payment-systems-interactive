import { useMemo, useState } from "react";
import { runMoneyLab } from "@payment/sim-engine";
import { BreakFixPanel, InvariantBar } from "@payment/ui-kit";
import { ChapterShell } from "../components/ChapterShell";

export function Chapter01Page() {
  const [useMinor, setUseMinor] = useState(false);
  const [result, setResult] = useState(() => runMoneyLab({ useFloat: true }));

  const invariants = useMemo(
    () => [
      {
        name: "splitSumExact",
        ok: useMinor
          ? result.splitSum === 100
          : Math.abs(result.splitSum - 1) < 0.001 && result.split.length === 3,
        message: useMinor ? `Σ split = ${result.splitSum} minor` : `Σ split ≈ ${result.splitSum}`,
        at: 0,
      },
      {
        name: "noFloatDrift",
        ok: result.driftMinor === 0,
        message:
          result.driftMinor === 0
            ? "accumulator exact"
            : `drift ${result.driftMinor} minor vs expected`,
        at: 0,
      },
    ],
    [result, useMinor],
  );

  const run = (fix: boolean) => {
    setUseMinor(fix);
    setResult(runMoneyLab({ useFloat: !fix }));
  };

  return (
    <ChapterShell slug="01-money">
      <BreakFixPanel
        seed={1_000_000}
        toggleLabel="Use integer minor units (cents) instead of float"
        toggleChecked={useMinor}
        onToggleChange={(v) => {
          setUseMinor(v);
          setResult(runMoneyLab({ useFloat: !v }));
        }}
        breakLabel="🔨 Break it (float)"
        fixLabel="🛠 Fix it (minor units)"
        onRunBreakIt={() => run(false)}
        onRunFixIt={() => run(true)}
      />
      <section className="lesson-section">
        <h2>Invariants</h2>
        <InvariantBar results={invariants} />
        <div className="metrics">
          mode={result.mode} · expected={result.expected} · actual={result.actual}
          {result.actualRawDollars != null ? ` · raw=$${result.actualRawDollars}` : ""} · split=
          {result.split.join(",")}
        </div>
      </section>
    </ChapterShell>
  );
}