import type { DataElement } from "@payment/sim-engine";

export interface PciScopePanelProps {
  elements: DataElement[];
  inScope: boolean;
  notes: string;
  locale?: "en" | "vi";
  onToggle: (element: DataElement, on: boolean) => void;
}

const OPTIONS: DataElement[] = ["pan", "cvv", "expiry", "token", "merchant_id"];

const LABELS: Record<DataElement, { en: string; vi: string }> = {
  pan: { en: "Card number", vi: "Số thẻ" },
  cvv: { en: "Security code", vi: "Mã bảo mật" },
  expiry: { en: "Expiry", vi: "Ngày hết hạn" },
  token: { en: "Token", vi: "Mã thay thế" },
  merchant_id: { en: "Shop id", vi: "Mã cửa hàng" },
};

export function PciScopePanel({
  elements,
  inScope,
  notes,
  locale = "en",
  onToggle,
}: PciScopePanelProps) {
  return (
    <div className="psi-panel">
      <p style={{ fontSize: "0.875rem", marginTop: 0 }}>
        {locale === "vi" ? "Phạm vi: " : "Scope: "}
        <strong style={{ color: inScope ? "var(--psi-fail)" : "var(--psi-ok)" }}>
          {inScope
            ? locale === "vi"
              ? "Số thẻ đi qua máy chủ ứng dụng"
              : "The card number flows through the app server"
            : locale === "vi"
              ? "Chỉ còn mã thay thế"
              : "Token-only path"}
        </strong>
      </p>
      <p style={{ fontSize: "0.8125rem", color: "var(--psi-muted)" }}>{notes}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "0.75rem" }}>
        {OPTIONS.map((el) => (
          <label key={el} className="psi-toggle">
            <input
              type="checkbox"
              checked={elements.includes(el)}
              onChange={(e) => onToggle(el, e.target.checked)}
            />
            {LABELS[el][locale]}
          </label>
        ))}
      </div>
    </div>
  );
}
