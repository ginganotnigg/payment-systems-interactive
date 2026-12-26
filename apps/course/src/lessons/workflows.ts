import type { Frame, NodeId, ScenarioTrace, SimEvent } from "@payment/sim-engine";

function event(
  seq: number,
  from: NodeId | undefined,
  to: NodeId | undefined,
  en: string,
  vi: string,
): SimEvent {
  return {
    seq,
    time: seq * 10,
    type: "http.request",
    message: en,
    from,
    to,
    flow: from && to ? "request" : undefined,
    payload: { caption: { en, vi } },
  };
}

function frame(
  seq: number,
  from: NodeId | undefined,
  to: NodeId | undefined,
  en: string,
  vi: string,
  balances: Record<string, number>,
): Frame {
  return {
    seq,
    time: seq * 10,
    event: event(seq, from, to, en, vi),
    balances,
    invariants: { story: { ok: true, message: "ok" } },
  };
}

function trace(id: string, frames: Frame[]): ScenarioTrace {
  return {
    scenarioId: id,
    seed: 1,
    guards: [],
    frames,
    final: [],
    metrics: {},
    events: frames.map((item) => item.event),
  };
}

const LEDGER_FULL = trace("workflow-ledger", [
  frame(1, undefined, undefined, "Payment starts. Customer 10,000. Shop 0.", "Bắt đầu. Khách 10.000. Cửa hàng 0.", {
    client: 10_000,
    merchant: 0,
  }),
  frame(2, "client", "api", "Customer asks to pay 3,000.", "Khách yêu cầu trả 3.000.", {
    client: 10_000,
    merchant: 0,
  }),
  frame(3, "api", "ledger", "Ledger writes: customer -3,000, shop +3,000.", "Sổ cái ghi: khách -3.000, cửa hàng +3.000.", {
    client: 10_000,
    merchant: 0,
  }),
  frame(4, "ledger", "wallet", "Balances are counted from the ledger.", "Số dư được đếm từ sổ cái.", {
    client: 7_000,
    merchant: 3_000,
  }),
]);

const LEDGER_BOX = trace("workflow-ledger-box", [
  frame(1, undefined, undefined, "The balance box still holds one number per person.", "Ô số dư vẫn giữ một số cho mỗi người.", {
    client: 10_000,
    merchant: 0,
  }),
  frame(2, "client", "api", "Customer asks to pay 3,000.", "Khách yêu cầu trả 3.000.", {
    client: 10_000,
    merchant: 0,
  }),
  frame(3, "api", "wallet", "The box overwrites the customer number, then the shop number.", "Ô ghi đè số của khách, rồi số của cửa hàng.", {
    client: 7_000,
    merchant: 3_000,
  }),
]);

const WORKFLOWS: Record<string, ScenarioTrace> = {
  "02-ledger": LEDGER_FULL,
  "01-money": trace("workflow-money", [
    frame(1, undefined, undefined, "Amount to split: 100.", "Số tiền cần chia: 100.", { amount: 100, shares: 0 }),
    frame(2, "client", "api", "Splitter receives 100 for 3 people.", "Bộ chia nhận 100 cho 3 người.", {
      amount: 100,
      shares: 0,
    }),
    frame(3, "api", "wallet", "Shares become 34, 33, and 33. Total stays 100.", "Các phần thành 34, 33 và 33. Tổng vẫn 100.", {
      amount: 100,
      shares: 100,
    }),
  ]),
  "03-lifecycle": trace("workflow-lifecycle", [
    frame(1, undefined, undefined, "Customer has 10,000 available. Shop has 0.", "Khách còn 10.000 để tiêu. Cửa hàng 0.", {
      client: 10_000,
      merchant: 0,
      held: 0,
    }),
    frame(2, "client", "api", "Hold 5,000. Available falls. Shop still 0.", "Giữ 5.000. Số tiêu được giảm. Cửa hàng vẫn 0.", {
      client: 5_000,
      merchant: 0,
      held: 5_000,
    }),
    frame(3, "api", "bank", "Take 5,000. Held money moves to the shop.", "Lấy 5.000. Tiền đang giữ chuyển sang cửa hàng.", {
      client: 5_000,
      merchant: 5_000,
      held: 0,
    }),
    frame(4, "bank", "ledger", "Settle. The shop keeps 5,000.", "Tất toán. Cửa hàng giữ 5.000.", {
      client: 5_000,
      merchant: 5_000,
      held: 0,
    }),
  ]),
  "08-reconciliation": trace("workflow-recon", [
    frame(1, undefined, undefined, "Ledger says shop 7,000. Bank says 10,000.", "Sổ cái ghi cửa hàng 7.000. Ngân hàng ghi 10.000.", {
      ledger: 7_000,
      bank: 10_000,
    }),
    frame(2, "ledger", "recon", "Checker reads the ledger amount.", "Bộ đối soát đọc số trên sổ cái.", {
      ledger: 7_000,
      bank: 10_000,
    }),
    frame(3, "bank", "recon", "Checker reads the bank statement and sees the gap.", "Bộ đối soát đọc sao kê và thấy chỗ lệch.", {
      ledger: 7_000,
      bank: 10_000,
    }),
  ]),
  "11-compliance": trace("workflow-pci", [
    frame(1, "client", "tokenizer", "Browser sends the card number to the tokenizer.", "Trình duyệt gửi số thẻ tới bộ đổi thẻ.", {
      panSeenByApi: 1,
    }),
    frame(2, "tokenizer", "api", "The app server receives a token, not the card number.", "Máy chủ ứng dụng nhận một mã thay thế, không nhận số thẻ.", {
      panSeenByApi: 0,
    }),
    frame(3, "api", "ledger", "The app server stores the payment with the token.", "Máy chủ ứng dụng lưu lần trả bằng mã thay thế.", {
      panSeenByApi: 0,
    }),
  ]),
};

export function getWorkflow(slug: string, hidden: string[] = []): ScenarioTrace | null {
  if (slug === "02-ledger" && hidden.includes("ledger")) return LEDGER_BOX;
  return WORKFLOWS[slug] ?? null;
}
