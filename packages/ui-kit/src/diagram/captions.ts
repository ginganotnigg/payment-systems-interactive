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
    return locale === "vi" ? "Máy chủ ứng dụng trả lời thành công" : "The app server answers OK";
  }
  if (message.startsWith("APPROVE ")) {
    return locale === "vi" ? "Một khoản nhỏ được duyệt" : "A small charge is approved";
  }
  if (message.startsWith("BLOCK ")) {
    return locale === "vi" ? "Một khoản bị chặn" : "A charge is blocked";
  }
  if (message.startsWith("webhook ") || message.startsWith("Bank webhook")) {
    return locale === "vi" ? "Ngân hàng gửi tin về" : "The bank sends a message back";
  }
  if (message.startsWith("Authorize ")) {
    return locale === "vi" ? "Máy chủ ứng dụng hỏi ngân hàng" : "The app server asks the bank";
  }
  if (message.startsWith("No response within deadline")) {
    return locale === "vi" ? "Hết giờ chờ, chưa có câu trả lời" : "The wait ran out with no answer";
  }
  if (message.startsWith("GET /status")) {
    return locale === "vi" ? "Máy chủ ứng dụng hỏi lại trạng thái" : "The app server asks for status again";
  }
  if (message === "status=approved") {
    return locale === "vi" ? "Ngân hàng báo đã duyệt" : "The bank says approved";
  }
  if (message.startsWith("Stored idempotency response")) {
    return locale === "vi" ? "Máy chủ ứng dụng lưu câu trả lời theo tên lần trả" : "The app server stores the answer under the payment name";
  }
  if (message.startsWith("Idempotency cache hit") || message.startsWith("200 replayed")) {
    return locale === "vi" ? "Lần gửi lại dùng câu trả lời đã lưu" : "The retry reuses the stored answer";
  }
  if (message.startsWith("200 OK chargeRef") || message.startsWith("200 OK withdraw")) {
    return locale === "vi" ? "Máy chủ ứng dụng trả lời thành công" : "The app server answers OK";
  }
  if (message.startsWith("READ balance=")) {
    return locale === "vi" ? "Máy chủ ứng dụng đọc số dư hiện tại" : "The app server reads the current balance";
  }
  if (message.startsWith("BEGIN order + outbox")) {
    return locale === "vi" ? "Máy chủ ứng dụng bắt đầu lưu lần trả" : "The app server starts saving the payment";
  }
  if (message.startsWith("Inserted outbox row")) {
    return locale === "vi" ? "Tin được lưu cùng lần trả" : "The news is saved with the payment";
  }
  if (message.startsWith("CRASH")) {
    return locale === "vi" ? "Máy dừng giữa chừng" : "The machine stops mid-way";
  }
  if (message.startsWith("Published ")) {
    return locale === "vi" ? "Người gửi đưa tin đi" : "The sender delivers the news";
  }
  if (message.startsWith("OrderPaid processed")) {
    return locale === "vi" ? "Hệ thống tiếp nhận tin" : "The next system receives the news";
  }
  if (message.startsWith("Duplicate ") && message.endsWith(" ignored")) {
    return locale === "vi" ? "Tin trùng bị bỏ" : "The duplicate message is ignored";
  }
  if (message.startsWith("payment still unknown")) {
    return locale === "vi" ? "Lần trả vẫn chưa biết" : "The payment is still unknown";
  }
  if (message === "captured") {
    return locale === "vi" ? "Tiền đã được lấy" : "The money has been taken";
  }
  if (message === "fees applied") {
    return locale === "vi" ? "Phí đã được ghi" : "The fee has been written";
  }
  if (message.startsWith("partial refund")) {
    return locale === "vi" ? "Hoàn một phần" : "A partial refund";
  }
  return message;
}
