import { useMemo, useState } from "react";
import { pciScopeSummary, type DataElement } from "@payment/sim-engine";
import { InvariantBar, PciScopePanel } from "@payment/ui-kit";
import { ChapterShell } from "../components/ChapterShell";
import { useLocale } from "../i18n/useLocale.js";

export function Chapter11Page() {
  const { locale } = useLocale();
  const [elements, setElements] = useState<DataElement[]>(["pan", "cvv", "expiry"]);

  const summary = useMemo(() => pciScopeSummary({ elements }), [elements]);

  const invariants = [
    {
      name: "pciScopeNarrow",
      ok: !summary.inScope,
      message: summary.inScope
        ? locale === "vi"
          ? "Máy chủ vẫn thấy dữ liệu thẻ"
          : "The server can still see card data"
        : locale === "vi"
          ? "Máy chủ chỉ thấy mã thay thế"
          : "The server sees only a token",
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
          locale={locale}
          notes={
            summary.inScope
              ? locale === "vi"
                ? "Số thẻ hoặc mã bảo mật đi qua máy chủ của bạn thì máy chủ đó nằm trong phạm vi dữ liệu thẻ. Đổi thẻ ở mép hệ thống."
                : "If a card number or security code reaches your server, that server is in the card-data scope. Swap the card at the edge."
              : locale === "vi"
                ? "Máy chủ chỉ thấy mã thay thế và thông tin phụ. Vẫn phải giữ mã thay thế như một bí mật."
                : "The server sees only a token and extra fields. Keep the token as a secret."
          }
          onToggle={onToggle}
        />
        <p style={{ fontSize: "0.875rem", color: "var(--psi-muted)", marginTop: "1rem" }}>
          {locale === "vi"
            ? "Bỏ số thẻ và mã bảo mật, rồi thêm mã thay thế. Đèn phạm vi chuyển xanh."
            : "Remove the card number and security code, then add a token. The scope light turns green."}
        </p>
      </section>
    </ChapterShell>
  );
}