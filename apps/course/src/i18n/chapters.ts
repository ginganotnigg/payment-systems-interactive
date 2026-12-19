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
    lead: "Naive balance updates and partial transfers break money conservation.",
    navLabel: "Chapter 0",
  },
  {
    slug: "01-money",
    title: "Money representation",
    lead: "Float drifts; integer minor units and fair splits do not.",
    navLabel: "Chapter 1",
  },
  {
    slug: "02-ledger",
    title: "Double-entry ledger",
    lead: "Balances are derived from immutable journals.",
    navLabel: "Chapter 2",
  },
  {
    slug: "03-lifecycle",
    title: "Transaction lifecycle",
    lead: "Click through authorize → capture → settle; illegal edges fail.",
    navLabel: "Chapter 3",
  },
  {
    slug: "04-idempotency",
    title: "Idempotency",
    lead: "Retries must replay the stored response, not charge again.",
    navLabel: "Chapter 4",
  },
  {
    slug: "05-concurrency",
    title: "Concurrency",
    lead: "Stale reads double-spend unless rows are locked.",
    navLabel: "Chapter 5",
  },
  {
    slug: "06-outbox",
    title: "Outbox pattern",
    lead: "Publish events in the same DB transaction; relay after crashes.",
    navLabel: "Chapter 6",
  },
  {
    slug: "07-bank-psp",
    title: "Bank / PSP",
    lead: "Timeout is unknown; poll status and dedupe webhooks.",
    navLabel: "Chapter 7",
  },
  {
    slug: "08-reconciliation",
    title: "Reconciliation",
    lead: "Classify ledger vs bank mismatches before T+1.",
    navLabel: "Chapter 8",
  },
  {
    slug: "09-settlement",
    title: "Settlement & refund",
    lead: "Fees, partial refunds, and merchant net must stay consistent.",
    navLabel: "Chapter 9",
  },
  {
    slug: "10-fraud",
    title: "Fraud & risk",
    lead: "Velocity rules block bursts; tune false positives vs leaks.",
    navLabel: "Chapter 10",
  },
  {
    slug: "11-compliance",
    title: "Security & PCI",
    lead: "Tokenize PAN at the edge to narrow PCI scope.",
    navLabel: "Chapter 11",
  },
  {
    slug: "12-chaos",
    title: "Capstone — Chaos mode",
    lead: "Retries, webhooks, and duplicate charges together — defenses must hold.",
    navLabel: "Chapter 12",
  },
];

const VI: ChapterCopy[] = [
  {
    slug: "00-why-payments",
    title: "Vì sao payment khó?",
    lead: "Cập nhật số dư kiểu naive và transfer dở dang làm lệch tổng tiền.",
    navLabel: "Chương 0",
  },
  {
    slug: "01-money",
    title: "Biểu diễn tiền",
    lead: "Float bị trôi; đơn vị nhỏ nhất (minor) và chia tiền vẫn khớp tổng.",
    navLabel: "Chương 1",
  },
  {
    slug: "02-ledger",
    title: "Sổ cái kế toán kép",
    lead: "Chương 0 chỉ có kho số dư. Chương này mới thêm sổ cái.",
    navLabel: "Chương 2",
  },
  {
    slug: "03-lifecycle",
    title: "Vòng đời giao dịch",
    lead: "Authorize → capture → settle; chuyển trạng thái sai bị chặn.",
    navLabel: "Chương 3",
  },
  {
    slug: "04-idempotency",
    title: "Idempotency",
    lead: "Retry phải trả cùng response, không trừ tiền lần nữa.",
    navLabel: "Chương 4",
  },
  {
    slug: "05-concurrency",
    title: "Concurrency",
    lead: "Đọc số dư cũ gây double-spend nếu không khóa hàng.",
    navLabel: "Chương 5",
  },
  {
    slug: "06-outbox",
    title: "Outbox",
    lead: "Ghi event cùng transaction DB; relay sau khi crash.",
    navLabel: "Chương 6",
  },
  {
    slug: "07-bank-psp",
    title: "Ngân hàng / PSP",
    lead: "Timeout = không biết; poll trạng thái và dedupe webhook.",
    navLabel: "Chương 7",
  },
  {
    slug: "08-reconciliation",
    title: "Đối soát",
    lead: "Phân loại lệch sổ cái với sao kê trước T+1.",
    navLabel: "Chương 8",
  },
  {
    slug: "09-settlement",
    title: "Settlement & hoàn tiền",
    lead: "Phí, hoàn một phần và net merchant phải khớp.",
    navLabel: "Chương 9",
  },
  {
    slug: "10-fraud",
    title: "Fraud & risk",
    lead: "Velocity rule chặn burst; cân false positive vs lọt gian lận.",
    navLabel: "Chương 10",
  },
  {
    slug: "11-compliance",
    title: "Bảo mật & PCI",
    lead: "Tokenize PAN ở edge để thu hẹp scope PCI.",
    navLabel: "Chương 11",
  },
  {
    slug: "12-chaos",
    title: "Capstone — Chaos",
    lead: "Retry + webhook + trùng charge cùng lúc — lớp phòng thủ phải giữ invariant.",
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
        title: "Học payment bằng cách làm hỏng hệ thống",
        lead: "Tiền không tự sinh ra hay mất đi. Mỗi bài có invariant checker trên màn hình.",
        heading: "Các chương",
        footnote: "P4: đóng góp kịch bản — xem docs/IMPLEMENTATION_PLAN.md",
        langSwitch: "English",
        otherLocale: "en" as Locale,
      }
    : {
        title: "Learn payments by breaking them",
        lead: "Money is not created or destroyed. Every lesson keeps a live invariant checker on screen.",
        heading: "Chapters",
        footnote: "Community scenarios: see IMPLEMENTATION_PLAN.md (P4)",
        langSwitch: "Tiếng Việt",
        otherLocale: "vi" as Locale,
      };
}