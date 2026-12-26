export interface MoneyBoardProps {
  opening: Record<string, number>;
  current: Record<string, number>;
  closing: Record<string, number>;
  locale: "en" | "vi";
}

const ACCOUNT: Record<string, { en: string; vi: string }> = {
  client: { en: "Customer", vi: "Khách" },
  "client-wallet": { en: "Customer", vi: "Khách" },
  customer: { en: "Customer", vi: "Khách" },
  merchant: { en: "Shop", vi: "Cửa hàng" },
  platform: { en: "Platform fee", vi: "Phí nền tảng" },
  cash: { en: "Cash", vi: "Tiền mặt" },
  vault: { en: "Vault", vi: "Két" },
  amount: { en: "Amount", vi: "Số tiền" },
  shares: { en: "Shares total", vi: "Tổng các phần" },
  held: { en: "Held", vi: "Đang giữ" },
  ledger: { en: "Ledger", vi: "Sổ cái" },
  bank: { en: "Bank statement", vi: "Sao kê" },
  panSeenByApi: { en: "App server sees card number", vi: "Máy chủ ứng dụng thấy số thẻ" },
};

const HIDDEN = new Set(["system-float", "bank-float", "vault", "cash"]);

function money(amount: number, locale: "en" | "vi"): string {
  return new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US").format(amount);
}

export function MoneyBoard({ opening, current, closing, locale }: MoneyBoardProps) {
  const accounts = [...new Set([...Object.keys(opening), ...Object.keys(current), ...Object.keys(closing)])].filter(
    (account) => !HIDDEN.has(account),
  );
  if (accounts.length === 0) return null;
  return (
    <section className="psi-money" aria-label={locale === "vi" ? "Tiền trước và sau" : "Money before and after"}>
      <h3>{locale === "vi" ? "Tiền trước và sau yêu cầu" : "Money before and after the request"}</h3>
      <table>
        <thead>
          <tr>
            <th>{locale === "vi" ? "Nguồn" : "Source"}</th>
            <th>{locale === "vi" ? "Trước" : "Before"}</th>
            <th>{locale === "vi" ? "Hiện tại" : "Now"}</th>
            <th>{locale === "vi" ? "Sau" : "After"}</th>
          </tr>
        </thead>
        <tbody>
          {accounts.map((account) => (
            <tr key={account}>
              <td>{ACCOUNT[account]?.[locale] ?? account}</td>
              <td>{money(opening[account] ?? 0, locale)}</td>
              <td>{money(current[account] ?? 0, locale)}</td>
              <td>{money(closing[account] ?? 0, locale)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
