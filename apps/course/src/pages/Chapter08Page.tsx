import { useMemo, useState } from "react";
import {
  CH08_PUZZLE_LINES,
  buildDefaultMismatches,
  scoreReconciliation,
  type MismatchKind,
} from "@payment/sim-engine";
import { InvariantBar, ReconciliationPanel } from "@payment/ui-kit";
import { ChapterShell } from "../components/ChapterShell";
import { useLocale } from "../i18n/useLocale.js";

const DETAIL_VI: Record<string, string> = {
  m1: "pay-b: sổ 1.800, ngân hàng 1.900",
  m2: "pay-c chỉ có trên sổ",
  m3: "pay-d chỉ có trên sao kê",
  m4: "pay-e trùng số tiền pay-d phía ngân hàng",
};

export function Chapter08Page() {
  const { locale } = useLocale();
  const mismatches = useMemo(() => {
    const items = buildDefaultMismatches();
    if (locale !== "vi") return items;
    return items.map((item) => ({ ...item, detail: DETAIL_VI[item.id] ?? item.detail }));
  }, [locale]);
  const [picks, setPicks] = useState<Record<string, MismatchKind | undefined>>({});
  const [graded, setGraded] = useState(false);

  const score = graded ? scoreReconciliation(picks as Record<string, MismatchKind>) : undefined;

  const invariants = [
    {
      name: "reconciliationComplete",
      ok: graded && score?.correct === score?.total,
      message:
        graded && score
          ? locale === "vi"
            ? `${score.correct}/${score.total} chỗ lệch đã phân loại`
            : `${score.correct}/${score.total} mismatches classified`
          : locale === "vi"
            ? "Chấm để kiểm"
            : "Grade to check",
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
          locale={locale}
          onPick={(id, kind) => setPicks((p) => ({ ...p, [id]: kind }))}
          score={score}
        />
        <button
          type="button"
          className="psi-btn psi-btn-primary"
          style={{ marginTop: "1rem" }}
          onClick={() => setGraded(true)}
        >
          {locale === "vi" ? "Chấm" : "Grade"}
        </button>
      </section>
    </ChapterShell>
  );
}
