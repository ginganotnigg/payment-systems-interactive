import type { I18n, Lesson, Question } from "./types.js";

const t = (en: string, vi: string): I18n => ({ en, vi });

function why(prompt: I18n, correct: I18n, wrong: I18n, whyRight: I18n, whyWrong: I18n): Question {
  return {
    kind: "why",
    prompt,
    options: [
      { id: "a", text: correct, correct: true, feedback: whyRight },
      { id: "b", text: wrong, correct: false, feedback: whyWrong },
    ],
  };
}

export const LESSONS: Lesson[] = [
  {
    slug: "00-why-payments",
    scenario: "ch00-naive-transfer",
    minutes: 8,
    learns: [
      { id: "store", text: t("A balance store keeps one number per account", "Kho số dư giữ một số cho mỗi tài khoản") },
      { id: "crash", text: t("A crash between debit and credit loses money", "Crash giữa debit và credit làm mất tiền") },
      { id: "gap", text: t("Two separate writes are the hole chapter 2 will close", "Hai lần ghi tách rời là lỗ hổng chương 2 sẽ bịt") },
    ],
    terms: [
      {
        id: "wallet",
        name: t("Balance store", "Kho số dư"),
        def: t(
          "A table of account → balance. A transfer updates two rows. If the process dies between those updates, the two rows no longer add up.",
          "Bảng tài khoản → số dư. Một lần chuyển sửa hai dòng. Nếu tiến trình chết giữa hai lần sửa, hai dòng không còn cộng lại đúng.",
        ),
      },
    ],
    steps: [
      {
        id: "problem",
        tag: "problem",
        title: t("The customer paid. Where did the money go?", "Khách đã trả. Tiền đi đâu?"),
        body: t(
          "PayX stores balances as columns. A crash after debiting the client, before crediting the merchant, makes money disappear.",
          "PayX lưu số dư thành cột. Crash sau khi trừ client, trước khi cộng merchant, làm tiền biến mất.",
        ),
        sim: { scenario: "ch00-naive-transfer", guards: [], autoplay: true },
        learns: ["crash"],
        change: t("Watch the payment leave the client and never arrive.", "Xem khoản tiền rời client mà không tới cửa hàng."),
      },
      {
        id: "term-wallet",
        tag: "question",
        title: t("What is the balance store?", "Kho số dư là gì?"),
        body: t("Name the box on the right before talking about the crash.", "Gọi tên ô bên phải trước khi nói về crash."),
        introduce: ["wallet"],
        learns: ["store"],
        change: t("The right-hand box is the balance store, not a ledger.", "Ô bên phải là kho số dư, chưa phải sổ cái."),
        question: why(
          t("What does the balance store keep?", "Kho số dư giữ gì?"),
          t("One current number per account", "Một số hiện tại cho mỗi tài khoản"),
          t("A history of every transfer", "Lịch sử mọi lần chuyển"),
          t("History comes later. This box only stores the latest balance.", "Lịch sử đến sau. Ô này chỉ giữ số dư mới nhất."),
          t("A naive store overwrites the number. It does not keep history.", "Kho naive ghi đè con số. Nó không giữ lịch sử."),
        ),
        sim: { scenario: "ch00-naive-transfer", guards: [] },
      },
      {
        id: "predict",
        tag: "question",
        title: t("Predict", "Dự đoán"),
        body: t("Watch the naive transfer, then answer.", "Xem transfer naive, rồi trả lời."),
        question: {
          kind: "predict",
          prompt: t("After the crash, is the sum of balances unchanged?", "Sau crash, tổng số dư có giữ nguyên không?"),
          options: [
            { id: "yes", text: t("Yes", "Có"), correct: false, feedback: t("The debit already left the client.", "Khoản trừ đã rời client.") },
            { id: "no", text: t("No — money vanished", "Không — tiền biến mất"), correct: true, feedback: t("The total dropped. The merchant never received the credit.", "Tổng bị giảm. Cửa hàng không nhận được tiền.") },
          ],
        },
        sim: { scenario: "ch00-naive-transfer", guards: [] },
      },
      {
        id: "why",
        tag: "question",
        title: t("Why", "Tại sao"),
        body: t("Name the mechanism, not the symptom.", "Hỏi cơ chế, không hỏi triệu chứng."),
        question: why(
          t("Why can the merchant miss the credit?", "Vì sao merchant có thể không nhận được tiền?"),
          t("Debit and credit are two separate writes", "Debit và credit là hai lần ghi tách rời"),
          t("The bank declined the card", "Ngân hàng từ chối thẻ"),
          t("Nothing ties the two writes into one action.", "Không có gì gắn hai lần ghi thành một hành động."),
          t("This scenario never calls a bank.", "Kịch bản này không gọi ngân hàng."),
        ),
      },
      {
        id: "whatif",
        tag: "question",
        title: t("What if", "Nếu thì"),
        body: t("The customer taps Pay twice while the first write is still open.", "Khách bấm Thanh toán hai lần khi lần ghi đầu chưa xong."),
        learns: ["gap"],
        change: t("The hole is still open: chapter 2 will introduce the ledger.", "Lỗ hổng vẫn còn: chương 2 mới giới thiệu sổ cái."),
        question: {
          kind: "whatIf",
          prompt: t("If Pay is tapped twice, can the client be debited twice?", "Nếu bấm Thanh toán hai lần, client có bị trừ hai lần không?"),
          options: [
            { id: "yes", text: t("Yes", "Có"), correct: true, feedback: t("Each tap is its own pair of writes.", "Mỗi lần bấm là một cặp ghi riêng.") },
            { id: "no", text: t("No, the balance store blocks it", "Không, kho số dư chặn"), correct: false, feedback: t("A balance column does not recognize a retry.", "Cột số dư không nhận ra retry.") },
          ],
        },
        sim: { scenario: "ch00-naive-transfer", guards: [], faults: { clientClicks: 2, crashAfterDebit: false } },
      },
      {
        id: "lab",
        tag: "summary",
        title: t("Lab", "Lab"),
        body: t("Replay the crash. Chapter 2 will add the ledger; this chapter only shows the hole.", "Chạy lại crash. Chương 2 mới thêm sổ cái; chương này chỉ cho thấy lỗ hổng."),
        sim: { scenario: "ch00-naive-transfer", guards: [] },
      },
    ],
  },
  {
    slug: "04-idempotency",
    scenario: "ch04-idempotency",
    minutes: 12,
    learns: [
      { id: "retry", text: t("A retry is a new request unless the API can recognize it", "Retry là request mới nếu API không nhận ra") },
      { id: "race", text: t("A key without a lock still races", "Có key mà không khóa vẫn bị race") },
    ],
    terms: [
      {
        id: "idem",
        name: t("Idempotency-Key", "Idempotency-Key"),
        def: t(
          "A name the client sends with a payment so the API can recognize a retry as the same intent.",
          "Cái tên client gửi kèm payment để API nhận ra retry là cùng một ý định.",
        ),
      },
      {
        id: "lock",
        name: t("Per-key lock", "Khóa theo key"),
        def: t(
          "A lock lets only one request work on a given idempotency key. The other waits, then reads the stored result.",
          "Khóa chỉ cho một request xử lý một idempotency key. Request kia chờ, rồi đọc kết quả đã lưu.",
        ),
      },
    ],
    steps: [
      {
        id: "happy",
        tag: "problem",
        title: t("One tap, one debit", "Một lần bấm, một lần trừ"),
        body: t("The client calls the API once. The ledger records one debit.", "Client gọi API một lần. Sổ cái ghi một khoản trừ."),
        sim: { scenario: "ch04-idempotency", guards: [], faults: { clientAttempts: 1, concurrentDuplicates: false }, autoplay: true },
        change: t("Same ledger as chapter 2. One request, one debit.", "Vẫn sổ cái của chương 2. Một request, một lần trừ."),
      },
      {
        id: "predict",
        tag: "question",
        title: t("The response never arrives", "Response không về"),
        body: t("The app retries. Guess before the trace runs.", "App retry. Đoán trước khi trace chạy."),
        question: {
          kind: "predict",
          prompt: t("How many debits will the ledger record?", "Sổ cái sẽ ghi mấy khoản trừ?"),
          options: [
            { id: "1", text: t("1", "1"), correct: false, feedback: t("Nothing identifies the retry as the same intent.", "Không có gì nhận ra retry là cùng một ý định.") },
            { id: "3", text: t("3", "3"), correct: true, feedback: t("Three attempts, three charges.", "Ba lần thử, ba lần trừ.") },
            { id: "2", text: t("2", "2"), correct: false, feedback: t("The preset sends three attempts.", "Preset gửi ba lần thử.") },
          ],
        },
        sim: { scenario: "ch04-idempotency", guards: [], autoplay: true },
        learns: ["retry"],
      },
      {
        id: "why",
        tag: "question",
        title: t("Why the API cannot tell", "Vì sao API không nhận ra"),
        body: t("The failure is missing identity, not a slow database.", "Lỗi là thiếu định danh, không phải DB chậm."),
        question: why(
          t("Why does the API treat the retry as a new payment?", "Vì sao API coi retry là một payment mới?"),
          t("The request carries nothing that names the same intent", "Request không mang gì để nhận ra cùng một ý định"),
          t("The client has a bug and sends a different amount", "Client bug và gửi số tiền khác"),
          t("Without a key, every POST is a fresh charge.", "Không có key, mỗi POST là một lần trừ mới."),
          t("The amount stays the same.", "Số tiền không đổi."),
        ),
      },
      {
        id: "key",
        tag: "solution",
        title: t("Store the key with the response", "Lưu key cùng response"),
        body: t("Turn on Idempotency-Key and the per-key lock. Later attempts replay.", "Bật Idempotency-Key và khóa theo key. Các lần sau chỉ replay."),
        introduce: ["idem"],
        change: t("The idempotency store appears next to the API.", "Kho idempotency xuất hiện cạnh API."),
        sim: {
          scenario: "ch04-idempotency",
          guards: ["idemKey", "idemLock"],
          compareGuards: [],
          guardsEditable: true,
          autoplay: true,
        },
        keyIdea: t("Retries must return the stored outcome.", "Retry phải trả lại kết quả đã lưu."),
      },
      {
        id: "race",
        tag: "question",
        title: t("Two requests, same instant", "Hai request cùng lúc"),
        body: t("Keep the key, drop the lock.", "Giữ key, tắt khóa."),
        question: why(
          t("Why can the wallet still be charged twice?", "Vì sao ví vẫn bị trừ hai lần?"),
          t("Both requests read “no key” before either writes", "Cả hai cùng đọc “chưa có key” trước khi ai kịp ghi"),
          t("The key expired", "Key hết hạn"),
          t("That is check-then-act.", "Đó là check-then-act."),
          t("This demo has no TTL.", "Demo này không có TTL."),
        ),
        sim: { scenario: "ch04-idempotency", guards: ["idemKey"], guardsEditable: true, autoplay: true },
        learns: ["race"],
      },
      {
        id: "term-lock",
        tag: "question",
        title: t("Why a per-key lock?", "Vì sao cần khóa theo key?"),
        body: t("The lock is the new box on the diagram.", "Khóa là ô mới trên sơ đồ."),
        introduce: ["lock"],
        change: t("The per-key lock appears. The second request waits.", "Khóa theo key xuất hiện. Request thứ hai phải chờ."),
        question: why(
          t("Why is a key not enough when two copies arrive together?", "Vì sao có key vẫn chưa đủ khi hai bản tới cùng lúc?"),
          t("Both can read “missing” before either writes the key", "Cả hai cùng đọc “chưa có” trước khi ai kịp ghi key"),
          t("The lock encrypts the card number", "Khóa mã hóa số thẻ"),
          t("The lock makes the second request wait for the first.", "Khóa bắt request thứ hai chờ request thứ nhất."),
          t("This lock is about timing, not encryption.", "Khóa này nói về thời điểm, không phải mã hóa."),
        ),
        sim: { scenario: "ch04-idempotency", guards: ["idemKey", "idemLock"], autoplay: true },
      },
      {
        id: "lock",
        tag: "solution",
        title: t("Claim the key first", "Giữ key trước"),
        body: t("The lock makes the second request wait, then replay.", "Khóa bắt request thứ hai chờ, rồi replay."),
        sim: { scenario: "ch04-idempotency", guards: ["idemKey", "idemLock"], autoplay: true },
      },
      {
        id: "tradeoff",
        tag: "tradeoff",
        title: t("How long to keep the key", "Giữ key bao lâu"),
        body: t("A TTL that is too short lets a late retry charge again. The same key with a different body should be rejected, not replayed.", "TTL quá ngắn khiến retry muộn trừ lại. Cùng key nhưng body khác thì phải từ chối, không replay."),
      },
      {
        id: "spot",
        tag: "question",
        title: t("Find the frame", "Tìm frame"),
        body: t("Run the naive trace and click the event where the second debit lands.", "Chạy trace naive và bấm event mà khoản trừ thứ hai xuất hiện."),
        question: {
          kind: "spotTheBug",
          prompt: t("The second debit is the first moment money is wrong. Did you find that frame?", "Khoản trừ thứ hai là lúc tiền bắt đầu sai. Bạn đã thấy frame đó chưa?"),
          options: [
            { id: "yes", text: t("I jumped to the violation", "Tôi đã nhảy tới chỗ vỡ"), correct: true, feedback: t("noDoubleCharge turns red on that debit.", "noDoubleCharge đỏ ở khoản trừ đó.") },
            { id: "no", text: t("Not yet", "Chưa"), correct: false, feedback: t("Use the invariant tile to jump.", "Bấm ô invariant để nhảy tới.") },
          ],
        },
        sim: { scenario: "ch04-idempotency", guards: [] },
      },
      {
        id: "lab",
        tag: "summary",
        title: t("Lab", "Lab"),
        body: t("Change retries and guards. The matrix turns off one guard at a time.", "Đổi số retry và guard. Ma trận tắt từng guard một."),
        sim: { scenario: "ch04-idempotency", guards: ["idemKey", "idemLock"], guardsEditable: true },
      },
    ],
  },
];

function shortLesson(
  slug: string,
  scenario: string | undefined,
  problem: [string, string, string, string],
  whyQ: Question,
  fixGuards: string[],
  whatIf: Question,
): Lesson {
  return {
    slug,
    scenario,
    minutes: 8,
    learns: [{ id: "core", text: t(problem[0], problem[1]) }],
    steps: [
      {
        id: "problem",
        tag: "problem",
        title: t(problem[0], problem[1]),
        body: t(problem[2], problem[3]),
        sim: scenario ? { scenario, guards: [], autoplay: true } : undefined,
        learns: ["core"],
      },
      {
        id: "predict",
        tag: "question",
        title: t("Predict", "Dự đoán"),
        body: t("Choose before the trace runs.", "Chọn trước khi trace chạy."),
        question: {
          kind: "predict",
          prompt: t("Will the naive run keep every invariant green?", "Bản naive có giữ mọi invariant xanh không?"),
          options: [
            { id: "yes", text: t("Yes", "Có"), correct: false, feedback: t("The naive path is the one that breaks.", "Bản naive chính là bản bị vỡ.") },
            { id: "no", text: t("No", "Không"), correct: true, feedback: t("Watch which invariant turns red.", "Xem invariant nào chuyển đỏ.") },
          ],
        },
        sim: scenario ? { scenario, guards: [] } : undefined,
      },
      { id: "why", tag: "question", title: t("Why", "Tại sao"), body: t("Answer before reading the fix.", "Trả lời trước khi xem cách sửa."), question: whyQ },
      {
        id: "fix",
        tag: "solution",
        title: t("Turn the guard on", "Bật guard"),
        body: t("Replay the same seed with the guard enabled.", "Chạy lại cùng seed với guard đã bật."),
        sim: scenario ? { scenario, guards: fixGuards, guardsEditable: true, autoplay: true } : undefined,
      },
      { id: "whatif", tag: "question", title: t("What if", "Nếu thì"), body: t("Change one guard and check again.", "Đổi một guard rồi kiểm lại."), question: whatIf, sim: scenario ? { scenario, guards: [], guardsEditable: true } : undefined },
      {
        id: "lab",
        tag: "summary",
        title: t("Lab", "Lab"),
        body: t("Use the toggles. A guard is a mechanism, not the invariant itself.", "Dùng toggle. Guard là cơ chế, không phải bản thân invariant."),
        sim: scenario ? { scenario, guards: fixGuards, guardsEditable: true } : undefined,
      },
    ],
  };
}

LESSONS.push(
  shortLesson(
    "01-money",
    undefined,
    ["Float drift", "Float bị trôi", "Adding 0.1 in binary floating point does not stay exact.", "Cộng 0.1 bằng float nhị phân không giữ được chính xác."],
    why(t("Where does the leftover dong go when 100 is split by 3?", "Khi chia 100 cho 3, đồng dư đi đâu?"), t("It must be assigned, or the split will not sum back", "Phải gán phần dư, nếu không tổng chia không khớp"), t("The bank absorbs it", "Ngân hàng chịu"), t("Integer splits distribute the remainder.", "Chia số nguyên phân phối phần dư."), t("No bank is involved.", "Không có ngân hàng ở đây.")),
    [],
    why(t("If each share is rounded on its own, what breaks?", "Nếu làm tròn từng phần riêng, cái gì vỡ?"), t("The shares may not add up to the original amount", "Các phần có thể không cộng lại bằng số gốc"), t("Only the currency symbol", "Chỉ ký hiệu tiền"), t("Rounding must preserve the total.", "Làm tròn phải giữ tổng."), t("The unit is unrelated.", "Đơn vị không liên quan.")),
  ),
  shortLesson(
    "02-ledger",
    undefined,
    ["Balances are computed", "Số dư được tính ra", "A stored balance can be overwritten. A journal cannot.", "Số dư lưu sẵn có thể bị ghi đè. Journal thì không."],
    why(t("Why not UPDATE a balance column?", "Vì sao không UPDATE cột balance?"), t("The history that explains the balance disappears", "Lịch sử giải thích số dư biến mất"), t("SQL cannot store integers", "SQL không lưu được số nguyên"), t("Audit needs the journal.", "Đối soát cần journal."), t("Integers are the point.", "Số nguyên mới là điểm chính.")),
    [],
    why(t("If an old journal can be edited, what fails?", "Nếu sửa được journal cũ, cái gì hỏng?"), t("You can no longer prove how a balance was reached", "Không còn chứng minh được số dư đến từ đâu"), t("The UI font", "Font giao diện"), t("Immutability is the audit trail.", "Bất biến chính là dấu vết kiểm toán."), t("Presentation is unrelated.", "Phần hiển thị không liên quan.")),
  ),
  shortLesson(
    "03-lifecycle",
    undefined,
    ["Capture is not authorize", "Capture không phải authorize", "Money is only reserved at authorize. Capture moves it.", "Authorize chỉ giữ tiền. Capture mới chuyển tiền."],
    why(t("Why must the server reject capture before authorize?", "Vì sao server phải chặn capture trước authorize?"), t("The UI can be skipped; the state machine cannot", "UI có thể bị bỏ qua; state machine thì không"), t("The button color would be wrong", "Màu nút sẽ sai"), t("Clients are not the authority.", "Client không phải nơi quyết định."), t("This is not a styling rule.", "Đây không phải quy tắc giao diện.")),
    [],
    why(t("How is a refund after settle different from a void before capture?", "Hoàn tiền sau settle khác void trước capture thế nào?"), t("A refund returns money that already moved", "Hoàn tiền trả lại khoản đã chuyển"), t("They are the same API call", "Chúng là cùng một API"), t("Void cancels a hold; refund reverses a capture.", "Void hủy phần giữ; refund đảo capture."), t("The lifecycle states differ.", "Các trạng thái vòng đời khác nhau.")),
  ),
  shortLesson(
    "05-concurrency",
    "ch05-concurrency",
    ["Two withdrawals, one balance", "Hai lần rút, một số dư", "Both requests read 1000 before either writes.", "Cả hai request đọc 1000 trước khi ai kịp ghi."],
    why(t("Why do both withdrawals see enough money?", "Vì sao cả hai lần rút đều thấy đủ tiền?"), t("Each read a stale snapshot", "Mỗi bên đọc một bản chụp cũ"), t("The bank topped up the account", "Ngân hàng nạp thêm"), t("The second write uses an old read.", "Lần ghi sau dùng kết quả đọc cũ."), t("No deposit happens here.", "Không có lần nạp nào.")),
    ["forUpdate"],
    why(t("Under heavy load, which strategy retries more?", "Khi tải cao, chiến lược nào retry nhiều hơn?"), t("Optimistic locking, because conflicts are detected at commit", "Khóa lạc quan, vì xung đột bị phát hiện lúc commit"), t("SELECT FOR UPDATE, because it never waits", "SELECT FOR UPDATE, vì nó không bao giờ chờ"), t("Optimistic retries the loser.", "Khóa lạc quan bắt bên thua thử lại."), t("FOR UPDATE waits instead of retrying.", "FOR UPDATE chờ chứ không retry.")),
  ),
  shortLesson(
    "06-outbox",
    "ch06-outbox",
    ["Commit, then crash", "Commit rồi crash", "The database write survived. The publish did not.", "Lần ghi DB còn. Lần publish thì không."],
    why(t("Why can “commit, then publish” lose the event?", "Vì sao “commit rồi publish” vẫn mất event?"), t("A crash can land between the two", "Crash có thể rơi vào giữa hai bước"), t("The ledger rejected the journal", "Sổ cái từ chối journal"), t("Two systems, no shared commit.", "Hai hệ thống, không chung một commit."), t("The journal was written.", "Journal đã được ghi.")),
    ["outbox"],
    why(t("If the relay publishes twice, what must downstream do?", "Nếu relay publish hai lần, downstream phải làm gì?"), t("Treat the event as idempotent", "Xử lý event theo kiểu idempotent"), t("Ignore every second event", "Bỏ mọi event thứ hai"), t("At-least-once delivery needs a dedupe key.", "At-least-once cần khóa chống trùng."), t("Dropping blindly can lose a real second event.", "Bỏ mù có thể mất event thật.")),
  ),
  shortLesson(
    "07-bank-psp",
    "ch07-bank-timeout",
    ["Timeout means unknown", "Timeout nghĩa là không biết", "The bank may have approved after your deadline.", "Ngân hàng có thể đã duyệt sau hạn chờ của bạn."],
    why(t("Why is retrying the charge the wrong response to a timeout?", "Vì sao retry charge là phản ứng sai với timeout?"), t("The first charge may already have succeeded", "Lần charge đầu có thể đã thành công"), t("Timeouts always mean the bank is down", "Timeout luôn nghĩa là ngân hàng sập"), t("Unknown is not failure.", "Không biết không phải thất bại."), t("The bank can still answer later.", "Ngân hàng vẫn có thể trả lời sau.")),
    ["statusPoll", "webhookDedup"],
    why(t("If you poll but do not dedupe webhooks, what breaks?", "Nếu poll mà không dedupe webhook, cái gì vỡ?"), t("The same approval can capture twice", "Cùng một lần duyệt có thể capture hai lần"), t("The payment stays unknown forever", "Payment kẹt unknown mãi"), t("Polling resolves status; dedup protects the ledger.", "Poll giải quyết trạng thái; dedup giữ sổ cái."), t("Polling is what leaves unknown.", "Chính polling đưa payment ra khỏi unknown.")),
  ),
  shortLesson(
    "08-reconciliation",
    undefined,
    ["The checker can be silent", "Checker có thể im lặng", "A bug that no invariant watches is found at reconciliation, often T+1.", "Bug mà không invariant nào theo dõi sẽ lộ lúc đối soát, thường là T+1."],
    why(t("If nobody reconciles, when is a double charge found?", "Nếu không đối soát, lúc nào phát hiện trừ hai lần?"), t("When the customer or the bank statement disagrees", "Khi khách hoặc sao kê ngân hàng không khớp"), t("At the next deploy", "Ở lần deploy sau"), t("Reconciliation is the backstop.", "Đối soát là lưới cuối."), t("Deploys do not compare statements.", "Deploy không so sao kê.")),
    [],
    why(t("If the checker is turned off, is the ledger correct?", "Nếu tắt checker, sổ cái có đúng không?"), t("No — the bug is only hidden", "Không — bug chỉ bị che"), t("Yes, green means correct", "Có, xanh nghĩa là đúng"), t("Observability is not correctness.", "Quan sát được không phải là đúng."), t("A missing check cannot repair money.", "Thiếu kiểm tra không sửa được tiền.")),
  ),
  shortLesson(
    "09-settlement",
    "ch09-settlement",
    ["Fees change the merchant net", "Phí làm đổi net merchant", "A partial refund does not automatically return the fee.", "Hoàn một phần không tự trả lại phí."],
    why(t("Why can the merchant net be short by two fees?", "Vì sao net merchant có thể thiếu hai lần phí?"), t("The fee was posted twice", "Phí bị ghi hai lần"), t("The customer paid twice", "Khách trả hai lần"), t("Netting must post the fee once.", "Đối trừ phải ghi phí một lần."), t("The capture amount did not change.", "Số tiền capture không đổi.")),
    ["feeNetting"],
    why(t("Does a partial refund reverse the whole fee?", "Hoàn một phần có đảo toàn bộ phí không?"), t("Only if the fee rule says so", "Chỉ khi quy tắc phí quy định vậy"), t("Always, automatically", "Luôn luôn, tự động"), t("Fee reversal is a separate journal.", "Đảo phí là một journal riêng."), t("Nothing reverses a fee unless you post it.", "Không có gì đảo phí nếu bạn không ghi.")),
  ),
  shortLesson(
    "10-fraud",
    "ch10-fraud",
    ["Card testing is a burst", "Card testing là một chuỗi", "Each amount can sit under the cap.", "Mỗi số tiền có thể nằm dưới hạn mức."],
    why(t("Why is an amount cap not enough?", "Vì sao chỉ hạn mức số tiền là chưa đủ?"), t("Many small charges can still be a burst", "Nhiều khoản nhỏ vẫn là một burst"), t("Caps only work in USD", "Hạn mức chỉ chạy với USD"), t("Velocity counts attempts, not just size.", "Velocity đếm số lần, không chỉ độ lớn."), t("The currency is unrelated.", "Loại tiền không liên quan.")),
    ["velocityRule", "amountCap"],
    why(t("What happens if the rule is tightened too far?", "Siết rule quá tay thì sao?"), t("Good customers get blocked", "Khách thật bị chặn"), t("Fraud becomes impossible forever", "Gian lận biến mất mãi"), t("False positives are the cost.", "False positive là cái giá."), t("Attackers change pattern.", "Kẻ tấn công đổi mẫu.")),
  ),
  shortLesson(
    "11-compliance",
    undefined,
    ["One PAN field", "Một field PAN", "If a card number touches your server, the server is in PCI scope.", "Nếu số thẻ đi qua server, server nằm trong scope PCI."],
    why(t("Why does one PAN field pull the system into scope?", "Vì sao một field PAN kéo cả hệ thống vào scope?"), t("Anything that can see card data must be controlled", "Mọi thứ nhìn thấy dữ liệu thẻ đều phải được kiểm soát"), t("PAN is only a display label", "PAN chỉ là nhãn hiển thị"), t("Scope follows the data.", "Scope đi theo dữ liệu."), t("The digits are the secret.", "Dãy số mới là bí mật.")),
    [],
    why(t("Is logging the request body safe after tokenization?", "Log body request sau khi tokenize có an toàn không?"), t("Only if the body no longer contains PAN or CVV", "Chỉ khi body không còn PAN hay CVV"), t("Logs are always out of scope", "Log luôn ngoài scope"), t("A log line can reintroduce card data.", "Một dòng log có thể đưa dữ liệu thẻ trở lại."), t("Logs are part of the system.", "Log là một phần của hệ thống.")),
  ),
  shortLesson(
    "12-chaos",
    "ch12-chaos",
    ["Retries and webhooks together", "Retry và webhook cùng lúc", "Each fault alone is familiar. Together they double-charge.", "Từng lỗi riêng thì quen. Cùng lúc thì trừ hai lần."],
    why(t("Which guards are the minimum here?", "Guard tối thiểu ở đây là gì?"), t("Idempotency for retries, and webhook dedup", "Idempotency cho retry, và dedup webhook"), t("A larger timeout", "Timeout dài hơn"), t("Each fault needs its own guard.", "Mỗi loại lỗi cần guard riêng."), t("Waiting longer does not dedupe.", "Chờ lâu hơn không chống trùng.")),
    ["idemKey", "webhookDedup"],
    why(t("If a crash lands between commit and publish, what else is required?", "Nếu crash giữa commit và publish, cần thêm gì?"), t("An outbox, so the event is not lost", "Outbox, để event không bị mất"), t("A second charge", "Một lần charge nữa"), t("Durability of the event is a separate invariant.", "Độ bền của event là một invariant khác."), t("Charging again makes the ledger worse.", "Charge thêm làm sổ cái tệ hơn.")),
  ),
);

const ledgerLesson = LESSONS.find((l) => l.slug === "02-ledger");
if (ledgerLesson) {
  ledgerLesson.terms = [
    {
      id: "ledger",
      name: t("Ledger", "Sổ cái"),
      def: t(
        "An append-only journal. Balances are computed from the journal. You do not overwrite yesterday's row.",
        "Journal chỉ ghi thêm. Số dư được tính từ journal. Không ghi đè dòng hôm qua.",
      ),
    },
  ];
  ledgerLesson.learns = [
    { id: "core", text: t("Balances are computed", "Số dư được tính ra") },
    { id: "ledger", text: t("The ledger is the first history of money movement", "Sổ cái là lịch sử đầu tiên của dòng tiền") },
  ];
  const opening = ledgerLesson.steps.find((step) => step.id === "problem");
  if (opening) {
    opening.hideNodes = ["ledger"];
    opening.learns = [];
    opening.body = t(
      "PayX still keeps one number per account, the same store as chapter 0. That number can be overwritten.",
      "PayX vẫn giữ một số cho mỗi tài khoản, đúng kho số dư của chương 0. Con số đó có thể bị ghi đè.",
    );
    opening.change = t(
      "Same balance store as chapter 0. The ledger is not on the diagram yet.",
      "Vẫn kho số dư của chương 0. Sổ cái chưa có trên sơ đồ.",
    );
  }
  ledgerLesson.steps.splice(1, 0, {
    id: "term-ledger",
    tag: "question",
    title: t("What is a ledger?", "Sổ cái là gì?"),
    body: t("Chapter 0 only had a balance store. This is the new component.", "Chương 0 chỉ có kho số dư. Đây là thành phần mới."),
    introduce: ["ledger"],
    learns: ["ledger", "core"],
    change: t("The ledger appears between the API and the balance store.", "Sổ cái xuất hiện giữa API và kho số dư."),
    question: why(
      t("What does a ledger keep that a balance store does not?", "Sổ cái giữ gì mà kho số dư không giữ?"),
      t("The journal that explains each balance", "Journal giải thích từng số dư"),
      t("Only the latest number, overwritten in place", "Chỉ số mới nhất, ghi đè tại chỗ"),
      t("A balance is a result. The journal is the record.", "Số dư là kết quả. Journal mới là bản ghi."),
      t("Overwriting the latest number is the chapter 0 store.", "Ghi đè số mới nhất chính là kho ở chương 0."),
    ),
  });
}

function addTermStep(
  slug: string,
  afterId: string,
  term: { id: string; name: I18n; def: I18n },
  step: { id: string; title: I18n; body: I18n; change: I18n; question: Question; learns?: string[] },
) {
  const lesson = LESSONS.find((item) => item.slug === slug);
  if (!lesson || lesson.steps.some((item) => item.id === step.id)) return;
  lesson.terms = [...(lesson.terms ?? []), { id: term.id, name: term.name, def: term.def }];
  lesson.learns = [...lesson.learns, { id: term.id, text: term.name }];
  const at = lesson.steps.findIndex((item) => item.id === afterId);
  if (at < 0) return;
  lesson.steps.splice(at + 1, 0, {
    id: step.id,
    tag: "question",
    title: step.title,
    body: step.body,
    introduce: [term.id],
    learns: [term.id, ...(step.learns ?? [])],
    change: step.change,
    question: step.question,
    sim: lesson.steps[at]?.sim,
  });
}

addTermStep(
  "05-concurrency",
  "problem",
  {
    id: "row-lock",
    name: t("Row lock", "Khóa hàng"),
    def: t(
      "A row lock makes the second withdrawal wait until the first write finishes, so it cannot spend a stale balance.",
      "Khóa hàng bắt lần rút thứ hai chờ lần ghi thứ nhất xong, nên không tiêu số dư cũ.",
    ),
  },
  {
    id: "term-lock",
    title: t("What is a row lock?", "Khóa hàng là gì?"),
    body: t("Two readers can both see 1000 until one of them locks the row.", "Hai bên cùng thấy 1000 cho đến khi một bên khóa hàng."),
    change: t("The balance row is the thing both withdrawals fight over.", "Hàng số dư là thứ cả hai lần rút đang tranh."),
    question: why(
      t("Why does a per-row lock stop the second withdrawal from using a stale read?", "Vì sao khóa từng hàng chặn lần rút thứ hai dùng số đọc cũ?"),
      t("The second request waits, then reads the balance after the first write", "Request thứ hai phải chờ, rồi đọc số dư sau lần ghi đầu"),
      t("It encrypts the account number", "Nó mã hóa số tài khoản"),
      t("The lock is about order, not secrecy.", "Khóa này nói về thứ tự, không phải bí mật."),
      t("Nothing here is a card number.", "Ở đây không có số thẻ."),
    ),
  },
);

addTermStep(
  "07-bank-psp",
  "problem",
  {
    id: "unknown",
    name: t("Unknown", "Không biết"),
    def: t(
      "A timeout means the bank might already have approved. It is not the same as a decline.",
      "Timeout nghĩa là ngân hàng có thể đã duyệt. Đó không phải là từ chối.",
    ),
  },
  {
    id: "term-unknown",
    title: t("What does timeout mean?", "Timeout nghĩa là gì?"),
    body: t("The bank box can stay silent after it has already moved money.", "Ô ngân hàng có thể im lặng sau khi đã chuyển tiền."),
    change: t("Acme Bank is on the diagram. Silence is not a decline.", "Acme Bank có trên sơ đồ. Im lặng không phải từ chối."),
    question: why(
      t("After a timeout, what do you know about the charge?", "Sau timeout, bạn biết gì về khoản trừ?"),
      t("Nothing yet — it may have succeeded", "Chưa biết gì — nó có thể đã thành công"),
      t("It failed, so it is safe to charge again", "Nó thất bại, nên trừ lại là an toàn"),
      t("Unknown is its own state.", "Không biết là một trạng thái riêng."),
      t("A missing answer is not a no.", "Không có câu trả lời không phải là từ chối."),
    ),
  },
);

const outbox = LESSONS.find((l) => l.slug === "06-outbox");
outbox?.steps.splice(3, 0, {
  id: "order",
  tag: "question",
  title: t("Put the outbox steps in order", "Sắp thứ tự outbox"),
  body: t("The list starts reversed. Move the steps until commit happens before publish.", "Danh sách đang đảo. Đưa commit lên trước publish."),
  sim: { scenario: "ch06-outbox", guards: ["outbox"], autoplay: true },
  question: {
    kind: "order",
    prompt: t("Which order survives a crash?", "Thứ tự nào sống sót sau crash?"),
    items: [
      t("Commit the order and the outbox row", "Commit đơn hàng và dòng outbox"),
      t("Relay reads the outbox", "Relay đọc outbox"),
      t("Publish to downstream", "Publish tới downstream"),
    ],
    feedback: t(
      "The event is durable before anyone tries to publish it.",
      "Event đã bền trước khi ai đó publish.",
    ),
  },
});

addTermStep(
  "06-outbox",
  "order",
  {
    id: "outbox",
    name: t("Outbox", "Outbox"),
    def: t(
      "A row written in the same database transaction as the business change, so a crash cannot lose the event.",
      "Một dòng ghi trong cùng transaction với thay đổi nghiệp vụ, để crash không làm mất event.",
    ),
  },
  {
    id: "term-outbox",
    title: t("What is an outbox?", "Outbox là gì?"),
    body: t("The publish can fail. The row in the same commit cannot disappear on its own.", "Publish có thể thất bại. Dòng ghi cùng commit thì không tự biến mất."),
    change: t("The outbox and the relay appear beside the database.", "Outbox và relay xuất hiện cạnh database."),
    question: why(
      t("What does the outbox keep that a later HTTP publish does not?", "Outbox giữ gì mà một lần HTTP publish sau đó không giữ?"),
      t("The event, inside the same commit as the order", "Event, nằm trong cùng commit với đơn hàng"),
      t("A copy of the customer's card number", "Bản sao số thẻ của khách"),
      t("If the commit succeeds, the event is still there after a crash.", "Commit thành công thì event vẫn còn sau crash."),
      t("Card data does not belong in the outbox.", "Dữ liệu thẻ không thuộc outbox."),
    ),
  },
);

const chaos = LESSONS.find((l) => l.slug === "12-chaos");
const chaosWhy = chaos?.steps.find((s) => s.id === "why");
if (chaosWhy) {
  chaosWhy.title = t("Pick the guards", "Chọn guard");
  chaosWhy.body = t(
    "Select the smallest set. Extra guards do not count as the minimum.",
    "Chọn tập nhỏ nhất. Guard thừa không được tính là tối thiểu.",
  );
  chaosWhy.sim = { scenario: "ch12-chaos", guards: [], autoplay: true };
  chaosWhy.question = {
    kind: "pickGuards",
    prompt: t(
      "Pick the smallest set that keeps every invariant green.",
      "Chọn tập nhỏ nhất để mọi invariant xanh.",
    ),
    choices: [
      { id: "idemKey", text: t("Idempotency-Key", "Idempotency-Key") },
      { id: "webhookDedup", text: t("Webhook dedup", "Chống webhook trùng") },
      { id: "statusPoll", text: t("Status polling", "Poll trạng thái") },
    ],
    answer: ["idemKey", "webhookDedup"],
    feedback: t(
      "Retries need a key. Duplicate webhooks need dedup. Polling does not stop either fault.",
      "Retry cần key. Webhook trùng cần dedup. Poll không chặn hai lỗi này.",
    ),
  };
}

export function getLesson(slug: string): Lesson | undefined {
  return LESSONS.find((l) => l.slug === slug);
}
