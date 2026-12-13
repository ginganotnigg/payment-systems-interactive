import { useMemo, useState } from "react";
import { pciScopeSummary, type DataElement } from "@payment/sim-engine";
import { InvariantBar, PciScopePanel } from "@payment/ui-kit";
import { ChapterShell } from "../components/ChapterShell";

export function Chapter11Page() {
  const [elements, setElements] = useState<DataElement[]>(["pan", "cvv", "expiry"]);

  const summary = useMemo(() => pciScopeSummary({ elements }), [elements]);

  const invariants = [
    {
      name: "pciScopeNarrow",
      ok: !summary.inScope,
      message: summary.inScope ? "Sensitive card data in your trust zone" : "Tokenized path",
      at: 0,
    },
  ];

  const onToggle = (el: DataElement, on: boolean) => {
    setElements((prev) => (on ? [...prev, el] : prev.filter((x) => x !== el)));
  };

  return (
    <ChapterShell slug="11-compliance">
      <section className="lesson-section">
        <InvariantBar results={invariants} />
        <PciScopePanel
          elements={elements}
          inScope={summary.inScope}
          notes={summary.notes}
          onToggle={onToggle}
        />
        <p style={{ fontSize: "0.875rem", color: "var(--psi-muted)", marginTop: "1rem" }}>
          Try removing PAN/CVV and adding <code>token</code> — scope indicator turns green.
        </p>
      </section>
    </ChapterShell>
  );
}