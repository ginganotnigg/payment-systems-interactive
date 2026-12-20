export function humanCaption(message: string | undefined, locale: "en" | "vi", payload?: Record<string, unknown>): string | null {
  const caption = payload?.caption;
  if (caption && typeof caption === "object" && caption !== null && locale in caption) {
    const text = (caption as Record<string, unknown>)[locale];
    if (typeof text === "string") return text;
  }
  if (!message) return null;
  if (/^Chapter \d+:/.test(message) || message === "Done" || message === "Scenario finished") {
    return locale === "vi" ? "Bắt đầu lần chạy" : "Run starts";
  }
  if (message.startsWith("User clicks Pay")) {
    return locale === "vi" ? "Khách bấm Trả tiền" : "Customer taps Pay";
  }
  if (message === "502 gateway crash" || message.startsWith("Crash before crediting")) {
    return locale === "vi" ? "Máy dừng giữa lúc trừ và lúc cộng" : "The machine stops between take and give";
  }
  if (message.startsWith("Naive debit")) {
    return locale === "vi" ? "Ô số dư trừ tiền khách" : "The balance box takes money from the customer";
  }
  if (message.startsWith("Naive credit")) {
    return locale === "vi" ? "Ô số dư cộng tiền cho cửa hàng" : "The balance box gives money to the shop";
  }
  const names: Record<string, { en: string; vi: string }> = {
    client: { en: "customer", vi: "khách" },
    "client-wallet": { en: "customer", vi: "khách" },
    customer: { en: "customer", vi: "khách" },
    merchant: { en: "shop", vi: "cửa hàng" },
    "bank-float": { en: "bank", vi: "ngân hàng" },
    "system-float": { en: "opening money", vi: "tiền mở sổ" },
    vault: { en: "vault", vi: "két" },
    platform: { en: "platform", vi: "nền tảng" },
  };
  const pretty = (account: string) => names[account]?.[locale] ?? account;
  const seed = message.match(/^Transfer (\d+) \S+ → \S+ \((?:seed|initial-float)\)$/);
  if (seed) {
    const amount = Number(seed[1]).toLocaleString(locale === "vi" ? "vi-VN" : "en-US");
    return locale === "vi" ? `Nạp ${amount} vào ví khách` : `Load ${amount} into the customer wallet`;
  }
  const transfer = message.match(/^Transfer (\d+) (\S+) → (\S+) \((.+)\)$/);
  if (transfer) {
    const amount = Number(transfer[1]).toLocaleString(locale === "vi" ? "vi-VN" : "en-US");
    return locale === "vi"
      ? `Chuyển ${amount} từ ${pretty(transfer[2])} sang ${pretty(transfer[3])}`
      : `Move ${amount} from ${pretty(transfer[2])} to ${pretty(transfer[3])}`;
  }
  if (message.startsWith("POST /pay attempt") || message.startsWith("POST /payments")) {
    return locale === "vi" ? "Khách gửi yêu cầu trả tiền" : "Customer sends a payment request";
  }
  if (message.startsWith("Journal ")) {
    return locale === "vi" ? "Sổ cái ghi một dòng lịch sử" : "The ledger writes a history line";
  }
  if (message === "200 OK" || message.startsWith("200 OK")) {
    return locale === "vi" ? "API trả lời thành công" : "API answers OK";
  }
  if (message.startsWith("webhook ")) {
    return locale === "vi" ? "Ngân hàng gửi tin về" : "The bank sends a message back";
  }
  return message;
}
