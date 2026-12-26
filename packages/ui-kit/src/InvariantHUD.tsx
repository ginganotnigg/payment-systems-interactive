import type { Frame, InvariantResult } from "@payment/sim-engine";

export interface InvariantHUDProps {
  frame?: Frame;
  final: InvariantResult[];
  metrics?: Record<string, number | string | boolean>;
  labels?: Record<string, string>;
  locale?: "en" | "vi";
  onJump?: (seq: number) => void;
  violationSeq?: number;
}

const ACCOUNT: Record<string, { en: string; vi: string }> = {
  client: { en: "Customer", vi: "Khách" },
  "client-wallet": { en: "Customer", vi: "Khách" },
  customer: { en: "Customer", vi: "Khách" },
  merchant: { en: "Shop", vi: "Cửa hàng" },
  platform: { en: "Platform fee", vi: "Phí nền tảng" },
  "system-float": { en: "Opening float", vi: "Tiền mở sổ" },
  "bank-float": { en: "Bank float", vi: "Tiền ngân hàng" },
};

const FALLBACK: Record<string, { en: string; vi: string }> = {
  moneyConserved: { en: "Money conserved", vi: "Tiền được bảo toàn" },
  ledgerBalanced: { en: "Ledger balanced", vi: "Sổ cái cân" },
  noDoubleCharge: { en: "No double charge", vi: "Không trừ hai lần" },
  noNegativeBalance: { en: "No negative balance", vi: "Không âm số dư" },
  eventuallyPublished: { en: "News sent", vi: "Tin đã gửi" },
  noStuckUnknown: { en: "Leaves unknown", vi: "Thoát trạng thái chưa biết" },
  merchantNetCorrect: { en: "Shop net", vi: "Tiền cửa hàng đúng" },
  fraudCaught: { en: "Fraud caught", vi: "Chặn được gian lận" },
};

const METRIC: Record<string, { en: string; vi: string }> = {
  chargeCount: { en: "Debits", vi: "Lần trừ" },
  idempotencyHits: { en: "Replayed retries", vi: "Retry được replay" },
  clientAccountBalance: { en: "Customer balance", vi: "Số dư khách" },
  completedTransfers: { en: "Finished transfers", vi: "Lần chuyển xong" },
  clientBalance: { en: "Customer balance", vi: "Số dư khách" },
  merchantBalance: { en: "Merchant balance", vi: "Số dư cửa hàng" },
  charges: { en: "Debits", vi: "Lần trừ" },
};

function money(amount: number, locale: "en" | "vi"): string {
  return new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US").format(amount);
}

export function InvariantHUD({
  frame,
  final,
  metrics,
  labels,
  locale = "en",
  onJump,
  violationSeq,
}: InvariantHUDProps) {
  const rows = final.map((inv) => {
    const live = frame?.invariants[inv.name];
    const ok = live ? live.ok : inv.ok;
    return { name: inv.name, ok, label: labels?.[inv.name] ?? FALLBACK[inv.name]?.[locale] ?? inv.name };
  });
  return (
    <div className="psi-hud" aria-live="polite">
      {rows.map((row) => (
        <button
          key={row.name}
          type="button"
          className={`psi-hud-tile ${row.ok ? "ok" : "fail"}`}
          onClick={() => violationSeq && onJump?.(violationSeq)}
        >
          <strong>{row.label}</strong>
          <span>{row.ok ? (locale === "vi" ? "Ổn" : "OK") : locale === "vi" ? "Lệch" : "Off"}</span>
        </button>
      ))}
      {frame &&
        Object.entries(frame.balances)
          .filter(([account]) => account !== "system-float" && account !== "bank-float")
          .map(([account, amount]) => (
          <div key={account} className="psi-hud-metric">
            {(ACCOUNT[account]?.[locale] ?? account)}: {money(amount, locale)}
          </div>
        ))}
      {metrics &&
        Object.entries(metrics)
          .filter(([k]) => METRIC[k])
          .filter(([k]) => !(frame && Object.keys(frame.balances).length > 0 && (k === "clientBalance" || k === "merchantBalance" || k === "clientAccountBalance")))
          .map(([k, v]) => (
            <div key={k} className="psi-hud-metric">
              {METRIC[k][locale]}: {typeof v === "number" ? money(v, locale) : String(v)}
            </div>
          ))}
    </div>
  );
}
