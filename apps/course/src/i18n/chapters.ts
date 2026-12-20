export type Locale = "en" | "vi";

export interface ChapterCopy {
  slug: string;
  title: string;
  lead: string;
  navLabel: string;
}

const EN: ChapterCopy[] = [
  {
    slug: "00-why-payments",
    title: "Why payments are hard",
    lead: "A customer can pay, and the money can still disappear.",
    navLabel: "Chapter 0",
  },
  {
    slug: "02-ledger",
    title: "The ledger",
    lead: "A payment writes a history. The balance is counted from that history.",
    navLabel: "Chapter 1",
  },
  {
    slug: "01-money",
    title: "How money is counted",
    lead: "Computers must count money in whole cents, or the total drifts.",
    navLabel: "Chapter 2",
  },
  {
    slug: "03-lifecycle",
    title: "A payment has stages",
    lead: "Holding money is not the same as taking it.",
    navLabel: "Chapter 3",
  },
  {
    slug: "04-idempotency",
    title: "Paying twice by accident",
    lead: "If the answer never comes back, a retry must not charge again.",
    navLabel: "Chapter 4",
  },
  {
    slug: "05-concurrency",
    title: "Two payments at once",
    lead: "Two requests can both see the same old balance.",
    navLabel: "Chapter 5",
  },
  {
    slug: "06-outbox",
    title: "Telling the next system",
    lead: "Saving the payment and sending the news must survive a crash.",
    navLabel: "Chapter 6",
  },
  {
    slug: "07-bank-psp",
    title: "When the bank goes quiet",
    lead: "No answer is not the same as a decline.",
    navLabel: "Chapter 7",
  },
  {
    slug: "08-reconciliation",
    title: "Checking the bank statement",
    lead: "If nobody compares the books, a mistake can sit until someone notices.",
    navLabel: "Chapter 8",
  },
  {
    slug: "09-settlement",
    title: "Fees and refunds",
    lead: "The shop does not keep the full amount the customer paid.",
    navLabel: "Chapter 9",
  },
  {
    slug: "10-fraud",
    title: "Stolen-card bursts",
    lead: "Many small charges can be an attack even when each one looks fine.",
    navLabel: "Chapter 10",
  },
  {
    slug: "11-compliance",
    title: "Keeping card numbers off your server",
    lead: "If a card number touches your server, that server is in scope.",
    navLabel: "Chapter 11",
  },
  {
    slug: "12-chaos",
    title: "Everything at once",
    lead: "Retries and bank messages can arrive together and charge twice.",
    navLabel: "Chapter 12",
  },
];

const VI: ChapterCopy[] = [
  {
    slug: "00-why-payments",
    title: "Vì sao payment khó?",
    lead: "Khách đã trả tiền, nhưng tiền vẫn có thể biến mất.",
    navLabel: "Chương 0",
  },
  {
    slug: "02-ledger",
    title: "Sổ cái",
    lead: "Mỗi lần trả tiền được ghi lại. Số dư được đếm từ lịch sử đó.",
    navLabel: "Chương 1",
  },
  {
    slug: "01-money",
    title: "Đếm tiền cho đúng",
    lead: "Máy phải đếm tiền bằng số nguyên, nếu không tổng sẽ lệch.",
    navLabel: "Chương 2",
  },
  {
    slug: "03-lifecycle",
    title: "Một lần trả tiền có nhiều bước",
    lead: "Giữ tiền chưa phải là lấy tiền.",
    navLabel: "Chương 3",
  },
  {
    slug: "04-idempotency",
    title: "Trả tiền hai lần vì lỗi mạng",
    lead: "Nếu câu trả lời không về, lần gửi lại không được trừ thêm.",
    navLabel: "Chương 4",
  },
  {
    slug: "05-concurrency",
    title: "Hai lần trả cùng lúc",
    lead: "Hai yêu cầu có thể cùng nhìn thấy một số dư cũ.",
    navLabel: "Chương 5",
  },
  {
    slug: "06-outbox",
    title: "Báo cho hệ thống tiếp theo",
    lead: "Lưu lần trả tiền và gửi tin đi phải sống sót sau khi máy dừng.",
    navLabel: "Chương 6",
  },
  {
    slug: "07-bank-psp",
    title: "Khi ngân hàng im lặng",
    lead: "Không có câu trả lời không có nghĩa là bị từ chối.",
    navLabel: "Chương 7",
  },
  {
    slug: "08-reconciliation",
    title: "Đối chiếu sao kê ngân hàng",
    lead: "Nếu không ai so sổ, lỗi có thể nằm đó đến khi có người phát hiện.",
    navLabel: "Chương 8",
  },
  {
    slug: "09-settlement",
    title: "Phí và hoàn tiền",
    lead: "Cửa hàng không giữ đủ số tiền khách đã trả.",
    navLabel: "Chương 9",
  },
  {
    slug: "10-fraud",
    title: "Hàng loạt lần quẹt thẻ gian",
    lead: "Nhiều khoản nhỏ vẫn có thể là tấn công dù từng khoản trông ổn.",
    navLabel: "Chương 10",
  },
  {
    slug: "11-compliance",
    title: "Không để số thẻ vào máy chủ",
    lead: "Nếu số thẻ đi qua máy chủ, máy chủ đó bị kéo vào phạm vi kiểm soát.",
    navLabel: "Chương 11",
  },
  {
    slug: "12-chaos",
    title: "Mọi lỗi cùng lúc",
    lead: "Gửi lại và tin từ ngân hàng có thể tới cùng lúc và trừ tiền hai lần.",
    navLabel: "Chương 12",
  },
];

const BY_LOCALE: Record<Locale, ChapterCopy[]> = { en: EN, vi: VI };

export function getChapterCopy(slug: string, locale: Locale): ChapterCopy {
  const list = BY_LOCALE[locale];
  return list.find((c) => c.slug === slug) ?? BY_LOCALE.en.find((c) => c.slug === slug)!;
}

export function listChapters(locale: Locale): ChapterCopy[] {
  return BY_LOCALE[locale];
}

export function homeCopy(locale: Locale) {
  return locale === "vi"
    ? {
        title: "Học hệ thống thanh toán bằng cách xem tiền đi đâu",
        lead: "Mỗi bài cho bạn xem một lần trả tiền, số dư trước và sau, và chỗ tiền bị lệch.",
        heading: "Các chương",
        footnote: "Bắt đầu từ chương 0. Mỗi chương chỉ thêm một ý mới.",
        langSwitch: "English",
        otherLocale: "en" as Locale,
      }
    : {
        title: "Learn payment systems by watching where the money goes",
        lead: "Each lesson shows one payment, the balances before and after, and where the money breaks.",
        heading: "Chapters",
        footnote: "Start at chapter 0. Each chapter adds one new idea.",
        langSwitch: "Tiếng Việt",
        otherLocale: "vi" as Locale,
      };
}