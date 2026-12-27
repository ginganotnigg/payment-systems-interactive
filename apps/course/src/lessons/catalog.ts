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
      { id: "crash", text: t("Why a crash between take and give can make money vanish", "Vì sao máy dừng giữa lúc trừ và lúc cộng có thể làm tiền biến mất") },
      { id: "store", text: t("What a balance box keeps, and what it forgets", "Ô số dư giữ gì, và quên gì") },
      { id: "gap", text: t("Why two separate writes are the hole the next chapter closes", "Vì sao hai lần ghi tách rời là lỗ hổng chương sau sẽ bịt") },
    ],
    terms: [
      {
        id: "wallet",
        name: t("Balance box", "Ô số dư"),
        def: t(
          "A list of people and how much money each one has right now. A payment changes two numbers. If the machine dies after the first change, the two numbers no longer add up.",
          "Danh sách người và số tiền mỗi người đang có. Một lần trả tiền sửa hai con số. Nếu máy chết sau lần sửa đầu, hai con số không còn cộng lại đúng.",
        ),
      },
    ],
    steps: [
      {
        id: "problem",
        tag: "problem",
        title: t("The customer paid. Where did the money go?", "Khách đã trả. Tiền đi đâu?"),
        body: t(
          "A customer pays the shop. The customer starts with 10,000. The machine takes the money, then stops before it can give that money to the shop. Watch the request, then look at the money board: before and after.",
          "Khách trả tiền cho cửa hàng. Khách bắt đầu với 10.000. Máy trừ tiền, rồi dừng trước khi kịp cộng cho cửa hàng. Xem yêu cầu, rồi nhìn bảng tiền: trước và sau.",
        ),
        sim: { scenario: "ch00-naive-transfer", guards: [], autoplay: true },
        learns: ["crash"],
        keyIdea: t("A payment is two writes. If the second never happens, the money is gone.", "Một lần trả là hai lần ghi. Nếu lần thứ hai không xảy ra, tiền biến mất."),
        change: t("Follow the payment from the customer to the shop.", "Theo dõi tiền đi từ khách sang cửa hàng."),
      },
      {
        id: "term-wallet",
        tag: "question",
        title: t("What is the balance box?", "Ô số dư là gì?"),
        body: t("Name the balance box on the diagram before talking about the crash.", "Gọi tên ô số dư trên sơ đồ trước khi nói về lúc máy dừng."),
        introduce: ["wallet"],
        learns: ["store"],
        change: t("The balance box only stores the latest balance.", "Ô số dư chỉ giữ số dư mới nhất."),
        question: why(
          t("What does the balance box keep?", "Ô số dư giữ gì?"),
          t("One current number for each person", "Một số hiện tại cho mỗi người"),
          t("A history of every payment", "Lịch sử mọi lần trả tiền"),
          t("History comes in the next chapter. This box only stores the latest number.", "Lịch sử đến ở chương sau. Ô này chỉ giữ số mới nhất."),
          t("This box overwrites the number. It does not keep history.", "Ô này ghi đè con số. Nó không giữ lịch sử."),
        ),
        sim: { scenario: "ch00-naive-transfer", guards: [] },
      },
      {
        id: "predict",
        tag: "question",
        title: t("Guess first", "Đoán trước"),
        body: t("Watch the payment, then answer. Look at the money board: before and after.", "Xem lần trả tiền, rồi trả lời. Nhìn bảng tiền: trước và sau."),
        question: {
          kind: "predict",
          prompt: t("After the machine stops, is the total money still the same?", "Sau khi máy dừng, tổng tiền còn nguyên không?"),
          options: [
            { id: "yes", text: t("Yes", "Có"), correct: false, feedback: t("The customer was already charged.", "Khách đã bị trừ tiền.") },
            { id: "no", text: t("No — some money vanished", "Không — một phần tiền biến mất"), correct: true, feedback: t("The customer has less. The shop never received it.", "Khách bị ít tiền hơn. Cửa hàng không nhận được.") },
          ],
        },
        sim: { scenario: "ch00-naive-transfer", guards: [] },
      },
      {
        id: "why",
        tag: "question",
        title: t("Why did the shop miss the money?", "Vì sao cửa hàng không nhận được tiền?"),
        body: t("Look for the two separate writes, not a bank decline.", "Tìm hai lần ghi tách rời, đừng nghĩ ngân hàng từ chối."),
        question: why(
          t("Why can the shop miss the money?", "Vì sao cửa hàng có thể không nhận được tiền?"),
          t("Taking money and giving money are two separate writes", "Trừ tiền và cộng tiền là hai lần ghi tách rời"),
          t("The bank declined the card", "Ngân hàng từ chối thẻ"),
          t("Nothing ties the two writes into one action.", "Không có gì gắn hai lần ghi thành một việc."),
          t("This story never calls a bank.", "Câu chuyện này không gọi ngân hàng."),
        ),
      },
      {
        id: "whatif",
        tag: "question",
        title: t("What if the customer taps Pay twice?", "Nếu khách bấm Trả tiền hai lần?"),
        body: t("The first write is still open. A second tap starts another payment.", "Lần ghi đầu chưa xong. Lần bấm thứ hai bắt đầu một lần trả khác."),
        learns: ["gap"],
        change: t("The hole is still open. The next chapter adds a ledger.", "Lỗ hổng vẫn còn. Chương sau mới thêm sổ cái."),
        question: {
          kind: "whatIf",
          prompt: t("If Pay is tapped twice, can the customer be charged twice?", "Nếu bấm Trả tiền hai lần, khách có bị trừ hai lần không?"),
          options: [
            { id: "yes", text: t("Yes", "Có"), correct: true, feedback: t("Each tap is its own pair of writes.", "Mỗi lần bấm là một cặp ghi riêng.") },
            { id: "no", text: t("No, the balance box blocks it", "Không, ô số dư chặn"), correct: false, feedback: t("A balance number does not recognize a retry.", "Một con số dư không nhận ra lần gửi lại.") },
          ],
        },
        sim: { scenario: "ch00-naive-transfer", guards: [], faults: { clientClicks: 2, crashAfterDebit: false } },
      },
      {
        id: "lab",
        tag: "summary",
        title: t("Watch it again", "Xem lại"),
        body: t("Replay the payment. The next chapter will add the ledger. This chapter only shows the hole.", "Chạy lại lần trả tiền. Chương sau mới thêm sổ cái. Chương này chỉ cho thấy lỗ hổng."),
        sim: { scenario: "ch00-naive-transfer", guards: [] },
      },
    ],
  },
  {
    slug: "02-ledger",
    minutes: 10,
    learns: [
      { id: "core", text: t("How a balance is counted from the payment history", "Số dư được đếm từ lịch sử trả tiền như thế nào") },
      { id: "ledger", text: t("What a ledger keeps that a stored number cannot", "Sổ cái giữ gì mà một con số lưu sẵn không giữ được") },
      { id: "path", text: t("The path of one payment: customer, app server, ledger, then balances", "Đường đi của một lần trả: khách, máy chủ ứng dụng, sổ cái, rồi số dư") },
    ],
    terms: [
      {
        id: "ledger",
        name: t("Ledger", "Sổ cái"),
        def: t(
          "A list of money movements that only grows. You add a new line. You do not erase yesterday. The balance is counted from those lines.",
          "Danh sách các lần tiền đi, chỉ được ghi thêm. Thêm một dòng mới. Không xóa dòng hôm qua. Số dư được đếm từ các dòng đó.",
        ),
      },
    ],
    steps: [
      {
        id: "problem",
        tag: "problem",
        title: t("A stored number can be overwritten", "Số lưu sẵn có thể bị ghi đè"),
        body: t(
          "PayX still keeps one number per person, the same box as chapter 0. Watch a payment: 3,000 should leave the customer and arrive at the shop.",
          "PayX vẫn giữ một số cho mỗi người, đúng ô của chương 0. Xem một lần trả tiền: 3.000 phải rời khách và tới cửa hàng.",
        ),
        hideNodes: ["ledger"],
        keyIdea: t("A stored number can be overwritten. History cannot.", "Số lưu sẵn có thể bị ghi đè. Lịch sử thì không."),
        change: t("Same balance box as chapter 0. The ledger is not on the diagram yet.", "Vẫn ô số dư của chương 0. Sổ cái chưa có trên sơ đồ."),
      },
      {
        id: "term-ledger",
        tag: "question",
        title: t("What is a ledger?", "Sổ cái là gì?"),
        body: t("Chapter 0 only had a balance box. This is the new part. Watch the payment write a history line, then the balances change.", "Chương 0 chỉ có ô số dư. Đây là phần mới. Xem lần trả tiền ghi một dòng lịch sử, rồi số dư đổi."),
        introduce: ["ledger"],
        learns: ["ledger", "core"],
        change: t("The ledger appears. The payment now writes a history line first.", "Sổ cái xuất hiện. Lần trả tiền giờ ghi một dòng lịch sử trước."),
        question: why(
          t("What does a ledger keep that a balance box does not?", "Sổ cái giữ gì mà ô số dư không giữ?"),
          t("The history that explains each balance", "Lịch sử giải thích từng số dư"),
          t("Only the latest number, overwritten in place", "Chỉ số mới nhất, ghi đè tại chỗ"),
          t("A balance is a result. The history is the record.", "Số dư là kết quả. Lịch sử mới là bản ghi."),
          t("Overwriting the latest number is the chapter 0 box.", "Ghi đè số mới nhất chính là ô ở chương 0."),
        ),
      },
      {
        id: "predict",
        tag: "question",
        title: t("Guess first", "Đoán trước"),
        body: t("If someone overwrites the shop's number, can you still prove what happened?", "Nếu ai đó ghi đè số của cửa hàng, bạn còn chứng minh được chuyện gì đã xảy ra không?"),
        question: {
          kind: "predict",
          prompt: t("After an overwrite, can you still see the old payment?", "Sau khi ghi đè, bạn còn thấy lần trả tiền cũ không?"),
          options: [
            { id: "yes", text: t("Yes, the balance box keeps history", "Có, ô số dư giữ lịch sử"), correct: false, feedback: t("The balance box only keeps the latest number.", "Ô số dư chỉ giữ số mới nhất.") },
            { id: "no", text: t("No, unless a ledger kept the line", "Không, trừ khi sổ cái đã giữ dòng đó"), correct: true, feedback: t("History is what lets you explain the balance.", "Lịch sử mới giúp giải thích số dư.") },
          ],
        },
      },
      {
        id: "why",
        tag: "question",
        title: t("Why not just update the number?", "Vì sao không chỉ sửa con số?"),
        body: t("A payment needs a record you can read later.", "Một lần trả tiền cần bản ghi để đọc lại sau."),
        question: why(
          t("Why not overwrite the balance column?", "Vì sao không ghi đè cột số dư?"),
          t("The history that explains the balance disappears", "Lịch sử giải thích số dư biến mất"),
          t("The computer cannot store whole numbers", "Máy không lưu được số nguyên"),
          t("Later checks need the history.", "Các lần kiểm sau cần lịch sử."),
          t("Whole numbers are what we want.", "Số nguyên mới là thứ ta cần."),
        ),
      },
      {
        id: "fix",
        tag: "solution",
        title: t("Write the history, then count the balance", "Ghi lịch sử, rồi đếm số dư"),
        body: t("Watch the request: customer → app server → ledger → balances. Compare the money board before and after.", "Xem yêu cầu: khách → máy chủ ứng dụng → sổ cái → số dư. So bảng tiền trước và sau."),
        change: t("The payment now leaves a history line, and both balances move.", "Lần trả tiền giờ để lại một dòng lịch sử, và cả hai số dư đều đổi."),
      },
      {
        id: "whatif",
        tag: "question",
        title: t("What if an old line can be edited?", "Nếu sửa được dòng cũ?"),
        body: t("A history you can rewrite is not a history.", "Lịch sử sửa được thì không còn là lịch sử."),
        question: why(
          t("If an old ledger line can be edited, what fails?", "Nếu sửa được dòng sổ cái cũ, cái gì hỏng?"),
          t("You can no longer prove how a balance was reached", "Không còn chứng minh được số dư đến từ đâu"),
          t("The page font", "Font chữ trên trang"),
          t("The record must stay as it was written.", "Bản ghi phải giữ nguyên như lúc viết."),
          t("The look of the page is unrelated.", "Giao diện không liên quan."),
        ),
      },
      {
        id: "lab",
        tag: "summary",
        title: t("Try the ledger", "Thử sổ cái"),
        body: t("Add a balanced pair of lines. Flip one sign and the ledger refuses.", "Thêm một cặp dòng cân. Đổi dấu một dòng thì sổ cái từ chối."),
      },
    ],
  },
  {
    slug: "01-money",
    minutes: 8,
    learns: [
      { id: "core", text: t("Why money is counted in whole smallest units", "Vì sao tiền được đếm bằng đơn vị nhỏ nhất, số nguyên") },
      { id: "split", text: t("Why a split must add back to the original amount", "Vì sao các phần chia phải cộng lại đúng số gốc") },
      { id: "drift", text: t("Where a leftover unit goes when 100 is split by 3", "Đơn vị dư đi đâu khi chia 100 cho 3") },
    ],
    terms: [
      {
        id: "minor",
        name: t("Smallest unit", "Đơn vị nhỏ nhất"),
        def: t(
          "Count 10.00 as 1000 cents, not as 10.0. Whole numbers do not drift when you add them.",
          "Đếm 10,00 thành 1000 xu, không đếm 10,0. Số nguyên không bị lệch khi cộng.",
        ),
      },
    ],
    steps: [
      {
        id: "problem",
        tag: "problem",
        title: t("Adding 0.1 can drift", "Cộng 0,1 có thể bị lệch"),
        body: t("A computer's decimal math is not the same as money math. Watch 100 being split. The parts must add back to 100.", "Phép thập phân của máy không giống phép đếm tiền. Xem 100 được chia. Các phần phải cộng lại đúng 100."),
        learns: ["core"],
        change: t("Follow 100 from the amount box, through the splitter, into the shares.", "Theo dõi 100 từ ô số tiền, qua bộ chia, vào các phần."),
      },
      {
        id: "term-minor",
        tag: "question",
        title: t("What is the smallest unit?", "Đơn vị nhỏ nhất là gì?"),
        body: t("Name the unit before talking about drift.", "Gọi tên đơn vị trước khi nói về độ lệch."),
        introduce: ["minor"],
        learns: ["core"],
        change: t("The amount is now counted in whole smallest units.", "Số tiền giờ được đếm bằng đơn vị nhỏ nhất, số nguyên."),
        question: why(
          t("Why count money in whole smallest units?", "Vì sao đếm tiền bằng đơn vị nhỏ nhất, số nguyên?"),
          t("Whole numbers add without leftover fractions", "Số nguyên cộng lại không để lại phần lẻ"),
          t("Banks only accept dollars", "Ngân hàng chỉ nhận đô la"),
          t("The unit is about exact counting.", "Đơn vị này để đếm cho đúng."),
          t("The currency name is unrelated.", "Tên loại tiền không liên quan."),
        ),
      },
      {
        id: "predict",
        tag: "question",
        title: t("Guess first", "Đoán trước"),
        body: t("100 split across 3 people. Can every share be the same whole number?", "Chia 100 cho 3 người. Mỗi phần có thể là cùng một số nguyên không?"),
        question: {
          kind: "predict",
          prompt: t("Will 100 split by 3 give three equal whole shares?", "Chia 100 cho 3 có ra ba phần nguyên bằng nhau không?"),
          options: [
            { id: "yes", text: t("Yes", "Có"), correct: false, feedback: t("100 does not divide evenly by 3.", "100 không chia hết cho 3.") },
            { id: "no", text: t("No — one share must take the leftover 1", "Không — một phần phải nhận 1 còn dư"), correct: true, feedback: t("34 + 33 + 33 = 100.", "34 + 33 + 33 = 100.") },
          ],
        },
      },
      {
        id: "why",
        tag: "question",
        title: t("Where does the leftover go?", "Phần dư đi đâu?"),
        body: t("The leftover unit must be given to someone.", "Đơn vị dư phải được giao cho một người."),
        question: why(
          t("When 100 is split by 3, where does the leftover unit go?", "Khi chia 100 cho 3, đơn vị dư đi đâu?"),
          t("It must be assigned, or the split will not sum back", "Phải gán phần dư, nếu không tổng chia không khớp"),
          t("The bank absorbs it", "Ngân hàng chịu"),
          t("Whole-number splits hand out the remainder.", "Chia số nguyên phát phần dư."),
          t("No bank is involved.", "Không có ngân hàng ở đây."),
        ),
      },
      {
        id: "whatif",
        tag: "question",
        title: t("What if each share is rounded alone?", "Nếu làm tròn từng phần riêng?"),
        body: t("Rounding each share by itself can lose or invent a unit.", "Làm tròn từng phần riêng có thể mất hoặc sinh thêm một đơn vị."),
        learns: ["split"],
        question: why(
          t("If each share is rounded on its own, what breaks?", "Nếu làm tròn từng phần riêng, cái gì vỡ?"),
          t("The shares may not add up to the original amount", "Các phần có thể không cộng lại bằng số gốc"),
          t("Only the currency symbol", "Chỉ ký hiệu tiền"),
          t("Rounding must keep the total.", "Làm tròn phải giữ tổng."),
          t("The unit name is unrelated.", "Tên đơn vị không liên quan."),
        ),
      },
      {
        id: "lab",
        tag: "summary",
        title: t("Try the money lab", "Thử phòng đếm tiền"),
        body: t("Run the float count, then the whole-unit count. Watch the total.", "Chạy cách đếm thập phân, rồi cách đếm số nguyên. Nhìn tổng."),
      },
    ],
  },
  {
    slug: "04-idempotency",
    scenario: "ch04-idempotency",
    minutes: 12,
    learns: [
      { id: "retry", text: t("Why a retry looks like a new payment unless the app server can recognize it", "Vì sao lần gửi lại trông như lần trả mới nếu máy chủ ứng dụng không nhận ra") },
      { id: "race", text: t("Why a name without a lock can still charge twice", "Vì sao có tên mà không khóa vẫn có thể trừ hai lần") },
      { id: "name", text: t("What a payment name stores, and when a retry must reuse it", "Tên lần trả lưu gì, và khi nào lần gửi lại phải dùng lại") },
    ],
    terms: [
      {
        id: "idem",
        name: t("Payment name", "Tên lần trả"),
        def: t(
          "A name the app sends with a payment so the app server can see that a retry is the same payment, not a new one.",
          "Cái tên app gửi kèm lần trả để máy chủ ứng dụng thấy lần gửi lại là cùng một lần trả, không phải lần mới.",
        ),
      },
      {
        id: "lock",
        name: t("Lock for that name", "Khóa theo tên"),
        def: t(
          "Only one request may work on a given payment name. The other waits, then reads the stored answer.",
          "Chỉ một yêu cầu được xử lý một tên lần trả. Yêu cầu kia chờ, rồi đọc câu trả lời đã lưu.",
        ),
      },
    ],
    steps: [
      {
        id: "happy",
        tag: "problem",
        title: t("One tap, one charge", "Một lần bấm, một lần trừ"),
        body: t("The customer taps Pay once. One request leaves the client, the app server writes the ledger, and the money leaves the customer once. Watch that happy path before the network fails.", "Khách bấm Trả tiền một lần. Một yêu cầu rời phía khách, máy chủ ứng dụng ghi sổ cái, và tiền rời khách đúng một lần. Xem đường đi suôn sẻ đó trước khi mạng hỏng."),
        sim: { scenario: "ch04-idempotency", guards: [], faults: { clientAttempts: 1, concurrentDuplicates: false }, autoplay: true },
        change: t("Same ledger as chapter 1. One request, one charge.", "Vẫn sổ cái của chương 1. Một yêu cầu, một lần trừ."),
      },
      {
        id: "predict",
        tag: "question",
        title: t("The response never arrives", "Câu trả lời không về"),
        body: t("The customer tapped once, but the answer never came back. The app sends the same payment again, then again. One person can send many requests. Guess how many times the customer will be charged. The run waits until you answer. Then watch the packets and the money board.", "Khách bấm một lần, nhưng câu trả lời không về. App gửi lại cùng lần trả, rồi gửi lại nữa. Một người có thể gửi nhiều yêu cầu. Đoán khách sẽ bị trừ mấy lần. Lần chạy chờ đến khi bạn trả lời. Sau đó xem các gói tin và bảng tiền."),
        question: {
          kind: "predict",
          prompt: t("How many times will the customer be charged?", "Khách sẽ bị trừ mấy lần?"),
          options: [
            { id: "1", text: t("1", "1"), correct: false, feedback: t("Nothing marks the retry as the same payment.", "Không có gì đánh dấu lần gửi lại là cùng một lần trả.") },
            { id: "3", text: t("3", "3"), correct: true, feedback: t("Three attempts, three charges.", "Ba lần thử, ba lần trừ.") },
            { id: "2", text: t("2", "2"), correct: false, feedback: t("This run sends three attempts.", "Lần chạy này gửi ba lần thử.") },
          ],
        },
        sim: { scenario: "ch04-idempotency", guards: [], autoplay: true },
        learns: ["retry"],
      },
      {
        id: "why",
        tag: "question",
        title: t("Why the app server cannot tell", "Vì sao máy chủ ứng dụng không nhận ra"),
        body: t("The missing piece is a name for this payment, not a slow database.", "Thứ còn thiếu là tên của lần trả này, không phải cơ sở dữ liệu chậm."),
        question: why(
          t("Why does the app server treat the retry as a new payment?", "Vì sao máy chủ ứng dụng coi lần gửi lại là lần trả mới?"),
          t("The request carries nothing that names the same payment", "Yêu cầu không mang gì để nhận ra cùng một lần trả"),
          t("The customer sent a different amount", "Khách gửi số tiền khác"),
          t("Without a name, every send is a fresh charge.", "Không có tên, mỗi lần gửi là một lần trừ mới."),
          t("The amount stays the same.", "Số tiền không đổi."),
        ),
      },
      {
        id: "key",
        tag: "solution",
        title: t("Give the payment a name", "Đặt tên cho lần trả"),
        body: t("Turn on the payment name and the lock. Later sends reuse the stored answer. Compare the two diagrams.", "Bật tên lần trả và khóa. Các lần gửi sau dùng lại câu trả lời đã lưu. So hai sơ đồ."),
        introduce: ["idem"],
        change: t("A store for payment names appears next to the app server.", "Kho tên lần trả xuất hiện cạnh máy chủ ứng dụng."),
        sim: {
          scenario: "ch04-idempotency",
          guards: ["idemKey", "idemLock"],
          compareGuards: [],
          guardsEditable: true,
          autoplay: true,
        },
        keyIdea: t("A retry must return the stored answer.", "Lần gửi lại phải trả về câu trả lời đã lưu."),
      },
      {
        id: "race",
        tag: "question",
        title: t("Two requests, same instant", "Hai yêu cầu cùng lúc"),
        body: t("Keep the name, drop the lock. Watch whether the customer is charged twice.", "Giữ tên, tắt khóa. Xem khách có bị trừ hai lần không."),
        question: why(
          t("Why can the customer still be charged twice?", "Vì sao khách vẫn có thể bị trừ hai lần?"),
          t("Both requests read “no name yet” before either writes", "Cả hai cùng đọc “chưa có tên” trước khi ai kịp ghi"),
          t("The name expired", "Tên hết hạn"),
          t("Both checked before either saved.", "Cả hai cùng kiểm trước khi ai kịp lưu."),
          t("This demo has no expiry.", "Bản demo này không có hạn."),
        ),
        sim: { scenario: "ch04-idempotency", guards: ["idemKey"], guardsEditable: true, autoplay: true },
        learns: ["race"],
      },
      {
        id: "term-lock",
        tag: "question",
        title: t("Why lock that name?", "Vì sao khóa tên đó?"),
        body: t("The lock is the new box on the diagram. The second request waits.", "Khóa là ô mới trên sơ đồ. Yêu cầu thứ hai phải chờ."),
        introduce: ["lock"],
        change: t("The lock appears. The second request waits.", "Khóa xuất hiện. Yêu cầu thứ hai phải chờ."),
        question: why(
          t("Why is a name not enough when two copies arrive together?", "Vì sao có tên vẫn chưa đủ khi hai bản tới cùng lúc?"),
          t("Both can read “missing” before either writes the name", "Cả hai cùng đọc “chưa có” trước khi ai kịp ghi tên"),
          t("The lock hides the card number", "Khóa che số thẻ"),
          t("The lock makes the second request wait for the first.", "Khóa bắt yêu cầu thứ hai chờ yêu cầu thứ nhất."),
          t("This lock is about timing, not hiding a card.", "Khóa này nói về thời điểm, không phải che thẻ."),
        ),
        sim: { scenario: "ch04-idempotency", guards: ["idemKey", "idemLock"], autoplay: true },
      },
      {
        id: "lock",
        tag: "solution",
        title: t("Take the name first", "Giữ tên trước"),
        body: t("The lock makes the second request wait, then reuse the stored answer.", "Khóa bắt yêu cầu thứ hai chờ, rồi dùng lại câu trả lời đã lưu."),
        sim: { scenario: "ch04-idempotency", guards: ["idemKey", "idemLock"], autoplay: true },
      },
      {
        id: "tradeoff",
        tag: "tradeoff",
        title: t("How long to keep the name", "Giữ tên bao lâu"),
        body: t("If the name is forgotten too soon, a late retry can charge again. The same name with a different amount should be refused.", "Nếu quên tên quá sớm, lần gửi lại muộn có thể trừ thêm. Cùng tên nhưng khác số tiền thì phải từ chối."),
      },
      {
        id: "spot",
        tag: "question",
        title: t("Find the moment", "Tìm thời điểm"),
        body: t("Run the payment without a name and find the second charge.", "Chạy lần trả không có tên và tìm lần trừ thứ hai."),
        question: {
          kind: "spotTheBug",
          prompt: t("The second charge is the first moment money is wrong. Did you find that moment?", "Lần trừ thứ hai là lúc tiền bắt đầu sai. Bạn đã thấy lúc đó chưa?"),
          options: [
            { id: "yes", text: t("I jumped to the broken moment", "Tôi đã nhảy tới lúc bị lệch"), correct: true, feedback: t("The “charged twice” light turns red on that charge.", "Đèn “trừ hai lần” đỏ ở lần trừ đó.") },
            { id: "no", text: t("Not yet", "Chưa"), correct: false, feedback: t("Use the status tile to jump.", "Bấm ô trạng thái để nhảy tới.") },
          ],
        },
        sim: { scenario: "ch04-idempotency", guards: [] },
      },
      {
        id: "lab",
        tag: "summary",
        title: t("Try the switches", "Thử các công tắc"),
        body: t("Turn the name and the lock on and off. Watch the money board.", "Bật tắt tên và khóa. Nhìn bảng tiền."),
        sim: { scenario: "ch04-idempotency", guards: ["idemKey", "idemLock"], guardsEditable: true },
      },
    ],
  },
];

function storyLesson(
  slug: string,
  scenario: string | undefined,
  copy: {
    learns: Array<{ id: string; en: string; vi: string }>;
    problem: { title: I18n; body: I18n; change?: I18n; keyIdea?: I18n };
    predict: Question;
    predictTitle?: I18n;
    predictBody?: I18n;
    predictIdea?: I18n;
    why: Question;
    whyTitle?: I18n;
    whyBody?: I18n;
    whyIdea?: I18n;
    fix: { title: I18n; body: I18n; change?: I18n; keyIdea?: I18n };
    whatIf: Question;
    whatIfTitle?: I18n;
    whatIfBody?: I18n;
    whatIfIdea?: I18n;
    lab: I18n;
    labTitle?: I18n;
    labIdea?: I18n;
    fixGuards: string[];
  },
): Lesson {
  return {
    slug,
    scenario,
    minutes: 8,
    learns: copy.learns.map((item) => ({ id: item.id, text: t(item.en, item.vi) })),
    steps: [
      {
        id: "problem",
        tag: "problem",
        title: copy.problem.title,
        body: copy.problem.body,
        change: copy.problem.change,
        keyIdea:
          copy.problem.keyIdea ??
          t(
            "Watch one request all the way through before naming the bug.",
            "Xem hết một yêu cầu trước khi gọi tên lỗi.",
          ),
        sim: scenario ? { scenario, guards: [], autoplay: true } : undefined,
        learns: [copy.learns[0]?.id ?? "core"],
      },
      {
        id: "predict",
        tag: "question",
        title: copy.predictTitle ?? t("Guess first", "Đoán trước"),
        body:
          copy.predictBody ??
          t(
            "Look at the request and the money board, then guess. The run waits until you answer.",
            "Nhìn yêu cầu và bảng tiền, rồi đoán. Lần chạy chờ đến khi bạn trả lời.",
          ),
        keyIdea:
          copy.predictIdea ??
          t("A guess makes you look at the money, not the slogan.", "Đoán trước bắt bạn nhìn tiền, không nhìn khẩu hiệu."),
        question: copy.predict,
        sim: scenario ? { scenario, guards: [] } : undefined,
      },
      {
        id: "why",
        tag: "question",
        title: copy.whyTitle ?? t("Why", "Tại sao"),
        body:
          copy.whyBody ??
          t(
            "Answer from the request you just watched. The cause is usually a missing check, not a slow machine.",
            "Trả lời từ yêu cầu vừa xem. Nguyên nhân thường là thiếu một lần kiểm, không phải máy chậm.",
          ),
        keyIdea: copy.whyIdea ?? t("Name the missing check.", "Gọi tên lần kiểm còn thiếu."),
        question: copy.why,
      },
      {
        id: "fix",
        tag: "solution",
        title: copy.fix.title,
        body: copy.fix.body,
        change: copy.fix.change,
        keyIdea:
          copy.fix.keyIdea ??
          t("The fix should change the money, not only the diagram.", "Cách sửa phải làm đổi tiền, không chỉ đổi sơ đồ."),
        sim: scenario ? { scenario, guards: copy.fixGuards, guardsEditable: true, autoplay: true } : undefined,
      },
      {
        id: "whatif",
        tag: "question",
        title: copy.whatIfTitle ?? t("What if", "Nếu thì"),
        body:
          copy.whatIfBody ??
          t(
            "Change one thing and look at the money again. A nearby mistake is often the next hole.",
            "Đổi một thứ rồi nhìn lại tiền. Lỗi gần đó thường là lỗ hổng tiếp theo.",
          ),
        keyIdea:
          copy.whatIfIdea ??
          t("One protection rarely covers every nearby fault.", "Một lớp bảo vệ hiếm khi che hết lỗi gần đó."),
        question: copy.whatIf,
        sim: scenario ? { scenario, guards: [], guardsEditable: true } : undefined,
      },
      {
        id: "lab",
        tag: "summary",
        title: copy.labTitle ?? t("Try it", "Thử"),
        body: copy.lab,
        keyIdea:
          copy.labIdea ??
          t("Turn the protection off and on, and watch the same request.", "Tắt rồi bật lớp bảo vệ, và xem cùng một yêu cầu."),
        sim: scenario ? { scenario, guards: copy.fixGuards, guardsEditable: true } : undefined,
      },
    ],
  };
}

LESSONS.push(
  storyLesson("03-lifecycle", undefined, {
    learns: [
      { id: "core", en: "Why holding money is not the same as taking it", vi: "Vì sao giữ tiền chưa phải là lấy tiền" },
      { id: "stages", en: "The path of one payment: hold, take, then settle", vi: "Đường đi của một lần trả: giữ, lấy, rồi tất toán" },
      { id: "refund", en: "How a refund after settle differs from canceling a hold", vi: "Hoàn tiền sau tất toán khác hủy bước giữ thế nào" },
    ],
    problem: {
      title: t("Holding is not taking", "Giữ chưa phải lấy"),
      body: t("The customer pays 5,000. First the money is held: the customer can no longer spend it, and the shop still has 0. Only later does it move to the shop. Watch the request, then compare the money board before and after each stage.", "Khách trả 5.000. Trước hết tiền bị giữ: khách không tiêu được nữa, cửa hàng vẫn 0. Sau đó tiền mới chuyển sang cửa hàng. Xem yêu cầu, rồi so bảng tiền trước và sau từng bước."),
      change: t("Follow one payment through hold, take, and settle.", "Theo một lần trả qua giữ, lấy, và tất toán."),
    },
    predict: {
      kind: "predict",
      prompt: t("After the hold, has the shop already received the money?", "Sau bước giữ, cửa hàng đã nhận tiền chưa?"),
      options: [
        { id: "yes", text: t("Yes", "Có"), correct: false, feedback: t("A hold only reserves the money.", "Bước giữ chỉ tạm giữ tiền.") },
        { id: "no", text: t("No — the shop is paid at take", "Chưa — cửa hàng nhận ở bước lấy"), correct: true, feedback: t("Hold reserves. Take moves.", "Giữ là tạm giữ. Lấy mới chuyển.") },
      ],
    },
    why: why(
      t("Why must the server refuse take before hold?", "Vì sao máy chủ phải từ chối lấy trước khi giữ?"),
      t("The screen can be skipped; the server still has to check the stage", "Màn hình có thể bị bỏ qua; máy chủ vẫn phải kiểm bước"),
      t("The button color would be wrong", "Màu nút sẽ sai"),
      t("The server is the one that knows the stage.", "Máy chủ mới là nơi biết đang ở bước nào."),
      t("This is not a styling rule.", "Đây không phải quy tắc giao diện."),
    ),
    fix: {
      title: t("Walk the legal path", "Đi đúng thứ tự"),
      body: t("Hold, then take, then settle. Watch the customer's available money and the shop's money.", "Giữ, rồi lấy, rồi tất toán. Nhìn tiền khả dụng của khách và tiền của cửa hàng."),
      change: t("The payment now moves through the three stages in order.", "Lần trả giờ đi qua ba bước theo thứ tự."),
    },
    whatIf: why(
      t("How is a refund after settle different from canceling a hold?", "Hoàn tiền sau tất toán khác hủy bước giữ thế nào?"),
      t("A refund returns money that already moved", "Hoàn tiền trả lại khoản đã chuyển"),
      t("They are the same request", "Chúng là cùng một yêu cầu"),
      t("Cancel drops a hold. Refund reverses a take.", "Hủy bỏ phần giữ. Hoàn đảo bước lấy."),
      t("The stages are different.", "Các bước khác nhau."),
    ),
    lab: t("Click hold, take, and settle. Try take first and watch it fail.", "Bấm giữ, lấy, và tất toán. Thử lấy trước và xem nó bị chặn."),
    fixGuards: [],
  }),
  storyLesson("05-concurrency", "ch05-concurrency", {
    learns: [
      { id: "core", en: "Why two requests can both spend the same old balance", vi: "Vì sao hai yêu cầu có thể cùng tiêu một số dư cũ" },
      { id: "wait", en: "How a row lock makes the second request wait", vi: "Khóa hàng bắt yêu cầu thứ hai chờ như thế nào" },
      { id: "retry", en: "When the optimistic path retries instead of waiting", vi: "Khi nào cách lạc quan phải thử lại thay vì chờ" },
    ],
    problem: {
      title: t("Two withdrawals, one balance", "Hai lần rút, một số dư"),
      body: t(
        "The account has 1,000. Two withdrawals of 800 leave the same client at once. Each request reads 1,000, decides there is enough, and writes 200. Watch both packets overlap at the app server, then look at the balance after both writes.",
        "Tài khoản còn 1.000. Hai lần rút 800 rời cùng phía khách một lúc. Mỗi yêu cầu đọc 1.000, thấy đủ tiền, rồi ghi 200. Xem hai gói tin chồng lên nhau ở máy chủ ứng dụng, rồi nhìn số dư sau cả hai lần ghi.",
      ),
      change: t("Two requests now touch the same balance at the same time.", "Hai yêu cầu giờ cùng đụng một số dư."),
      keyIdea: t("A read is only safe if nobody else writes before you do.", "Một lần đọc chỉ an toàn nếu chưa ai ghi trước khi bạn ghi."),
    },
    predictTitle: t("Can both withdrawals succeed?", "Cả hai lần rút có thành công không?"),
    predictBody: t(
      "Both requests saw 1,000. Guess the ending balance before the run continues. The money board waits for your answer.",
      "Cả hai yêu cầu cùng thấy 1.000. Đoán số dư cuối trước khi lần chạy tiếp tục. Bảng tiền chờ câu trả lời của bạn.",
    ),
    predictIdea: t("If both writes use the old read, 1,000 minus 800 twice cannot stay above zero.", "Nếu cả hai lần ghi dùng số đọc cũ, 1.000 trừ 800 hai lần không thể còn trên 0."),
    predict: {
      kind: "predict",
      prompt: t("If both see 1,000, what can the ending balance be?", "Nếu cả hai cùng thấy 1.000, số dư cuối có thể thành bao nhiêu?"),
      options: [
        { id: "neg", text: t("-600, because both spent the old 1,000", "-600, vì cả hai cùng tiêu số 1.000 cũ"), correct: true, feedback: t("Each write used the old read. 1,000 - 800 - 800 = -600.", "Mỗi lần ghi dùng số đọc cũ. 1.000 - 800 - 800 = -600.") },
        { id: "ok", text: t("200, because the second always sees the new balance", "200, vì bên thứ hai luôn thấy số dư mới"), correct: false, feedback: t("Without a lock, the second request can still see 1,000.", "Không có khóa, yêu cầu thứ hai vẫn có thể thấy 1.000.") },
      ],
    },
    whyTitle: t("Why both saw enough money", "Vì sao cả hai đều thấy đủ tiền"),
    whyBody: t(
      "The missing check is not a slower database. It is a rule that the second write must see the first write.",
      "Thứ còn thiếu không phải cơ sở dữ liệu chậm hơn. Đó là quy tắc: lần ghi sau phải thấy lần ghi trước.",
    ),
    whyIdea: t("The second write used a number that was already spent.", "Lần ghi sau dùng một con số đã bị tiêu."),
    why: why(
      t("Why do both withdrawals see enough money?", "Vì sao cả hai lần rút đều thấy đủ tiền?"),
      t("Each read the balance before the other wrote", "Mỗi bên đọc số dư trước khi bên kia ghi"),
      t("The bank added money between the two reads", "Ngân hàng cộng tiền giữa hai lần đọc"),
      t("The second write used an old read.", "Lần ghi sau dùng kết quả đọc cũ."),
      t("No deposit happens in this run.", "Lần chạy này không có lần nạp."),
    ),
    fix: {
      title: t("Make the second request wait", "Bắt yêu cầu thứ hai chờ"),
      body: t(
        "Turn on the row lock. The first withdrawal holds the balance row. The second waits, then reads 200 and refuses, because 200 cannot pay 800.",
        "Bật khóa hàng. Lần rút thứ nhất giữ hàng số dư. Lần thứ hai chờ, rồi đọc 200 và từ chối, vì 200 không trả được 800.",
      ),
      change: t("The second request now waits for the first write to finish.", "Yêu cầu thứ hai giờ chờ lần ghi thứ nhất xong."),
      keyIdea: t("Waiting is how the second request sees the new balance.", "Chờ là cách yêu cầu thứ hai thấy số dư mới."),
    },
    whatIfTitle: t("If the clash is found only at the end", "Nếu xung đột chỉ bị thấy ở cuối"),
    whatIfBody: t(
      "The optimistic path lets both requests run, then retries the loser. That is a different trade from waiting.",
      "Cách lạc quan để cả hai yêu cầu chạy, rồi bắt bên thua thử lại. Đó là đánh đổi khác với việc chờ.",
    ),
    whatIfIdea: t("Retrying is not free when many requests hit the same row.", "Thử lại không miễn phí khi nhiều yêu cầu cùng đụng một hàng."),
    whatIf: why(
      t("Under heavy load, which way retries more?", "Khi nhiều yêu cầu cùng lúc, cách nào phải thử lại nhiều hơn?"),
      t("The optimistic way, because the clash is found at the end", "Cách lạc quan, vì xung đột bị thấy ở cuối"),
      t("The wait-and-lock way, because it never waits", "Cách chờ rồi khóa, vì nó không bao giờ chờ"),
      t("The optimistic loser tries again.", "Bên thua ở cách lạc quan phải thử lại."),
      t("The lock way waits instead of retrying.", "Cách khóa thì chờ chứ không thử lại."),
    ),
    labTitle: t("Turn the lock on and off", "Bật tắt khóa hàng"),
    lab: t(
      "Turn the row lock and the optimistic check on and off. Watch the ending balance after both withdrawals.",
      "Bật tắt khóa hàng và cách lạc quan. Nhìn số dư cuối sau cả hai lần rút.",
    ),
    labIdea: t("The same two withdrawals should leave 200 when the second request waits.", "Cùng hai lần rút phải còn 200 khi yêu cầu thứ hai chịu chờ."),
    fixGuards: ["forUpdate"],
  }),
  storyLesson("06-outbox", "ch06-outbox", {
    learns: [
      { id: "core", en: "Why saving the payment and sending the news can split apart", vi: "Vì sao lưu lần trả và gửi tin đi có thể bị tách đôi" },
      { id: "order", en: "The order that survives a crash: save first, then send", vi: "Thứ tự sống sót sau khi máy dừng: lưu trước, gửi sau" },
      { id: "dup", en: "Why the next system must recognize the same news twice", vi: "Vì sao hệ thống tiếp theo phải nhận ra cùng một tin hai lần" },
    ],
    problem: {
      title: t("Saved, then the machine stops", "Đã lưu, rồi máy dừng"),
      body: t(
        "The customer pays. The app server saves the payment, then the machine stops before the news leaves. The books say the shop was paid. The next system never hears about it. Watch the request stop after the save, then compare the money board with the silent next system.",
        "Khách trả tiền. Máy chủ ứng dụng lưu lần trả, rồi máy dừng trước khi tin kịp đi. Sổ nói cửa hàng đã được trả. Hệ thống tiếp theo không nghe thấy. Xem yêu cầu dừng sau lần lưu, rồi so bảng tiền với hệ thống tiếp theo đang im.",
      ),
      change: t("The save survives. The outgoing news does not.", "Lần lưu còn. Tin gửi đi thì không."),
      keyIdea: t("A saved payment is not the same as a delivered message.", "Lần trả đã lưu chưa phải là tin đã tới nơi."),
    },
    predictTitle: t("Does the next system still hear?", "Hệ thống tiếp theo còn biết không?"),
    predictBody: t(
      "The payment is already on the books. Guess whether the next system learns about it after the crash.",
      "Lần trả đã nằm trên sổ. Đoán xem sau khi máy dừng, hệ thống tiếp theo có biết lần trả đó không.",
    ),
    predictIdea: t("If send never happens, the other system stays in the dark.", "Nếu lần gửi không xảy ra, hệ thống kia vẫn không biết."),
    predict: {
      kind: "predict",
      prompt: t("If the machine stops after the save, does the next system still hear about the payment?", "Nếu máy dừng sau lần lưu, hệ thống tiếp theo còn biết lần trả không?"),
      options: [
        { id: "yes", text: t("Yes, because the payment was saved", "Có, vì lần trả đã được lưu"), correct: false, feedback: t("Saving the payment did not send the news.", "Lưu lần trả không gửi tin đi.") },
        { id: "no", text: t("No — the news was lost", "Không — tin bị mất"), correct: true, feedback: t("Saving and sending were two separate steps.", "Lưu và gửi là hai bước tách rời.") },
      ],
    },
    whyTitle: t("Why save-then-send can still lose the news", "Vì sao lưu rồi gửi vẫn mất tin"),
    whyBody: t(
      "The two writes live in different places. A crash between them leaves one side done and the other side empty.",
      "Hai lần ghi nằm ở hai chỗ khác nhau. Máy dừng giữa chúng thì một bên xong, bên kia trống.",
    ),
    whyIdea: t("Two systems do not share one save unless you make them.", "Hai hệ thống không chung một lần lưu nếu bạn không làm vậy."),
    why: why(
      t("Why can “save, then send” lose the news?", "Vì sao “lưu rồi gửi” vẫn mất tin?"),
      t("The machine can stop between the two steps", "Máy có thể dừng giữa hai bước"),
      t("The ledger refused the payment", "Sổ cái từ chối lần trả"),
      t("The payment was saved. The news never left.", "Lần trả đã được lưu. Tin chưa kịp đi."),
      t("The books already show the payment.", "Sổ đã ghi lần trả."),
    ),
    fix: {
      title: t("Save the news with the payment", "Lưu tin cùng lần trả"),
      body: t(
        "Turn on the outbox. The news is written in the same save as the payment. After a crash, the sender can still read that saved note and deliver it.",
        "Bật hộp thư đi. Tin được ghi cùng lần lưu với lần trả. Sau khi máy dừng, người gửi vẫn đọc được ghi chú đó và đưa tin đi.",
      ),
      change: t("The outbox and the sender appear beside the database.", "Hộp thư đi và người gửi xuất hiện cạnh cơ sở dữ liệu."),
      keyIdea: t("If the save succeeds, the news is still there after a crash.", "Lưu thành công thì tin vẫn còn sau khi máy dừng."),
    },
    whatIfTitle: t("If the same news arrives twice", "Nếu cùng một tin tới hai lần"),
    whatIfBody: t(
      "A sender that retries can deliver the same note twice. The next system needs a name for that note, just as a payment retry needs a name.",
      "Người gửi thử lại có thể đưa cùng một ghi chú hai lần. Hệ thống tiếp theo cần tên cho ghi chú đó, giống lần trả gửi lại cần tên.",
    ),
    whatIfIdea: t("Delivering twice is safe only if the second copy is recognized.", "Gửi hai lần chỉ an toàn nếu bản thứ hai bị nhận ra."),
    whatIf: why(
      t("If the sender delivers the same news twice, what must the next system do?", "Nếu người gửi đưa cùng một tin hai lần, hệ thống tiếp theo phải làm gì?"),
      t("Recognize the same news and apply it once", "Nhận ra cùng một tin và chỉ áp dụng một lần"),
      t("Ignore every second message, even a new one", "Bỏ mọi tin thứ hai, kể cả tin mới"),
      t("A retry of news needs a name, like a payment retry.", "Tin gửi lại cũng cần tên, giống lần trả gửi lại."),
      t("Dropping blindly can lose a real second event.", "Bỏ mù có thể mất một tin thật sự mới."),
    ),
    labTitle: t("Turn the outbox on and off", "Bật tắt hộp thư đi"),
    lab: t(
      "Turn the outbox on and off. Watch whether the next system receives the news after the crash.",
      "Bật tắt hộp thư đi. Xem sau khi máy dừng, hệ thống tiếp theo có nhận tin không.",
    ),
    labIdea: t("The payment can stay saved either way. The news is what the outbox protects.", "Lần trả có thể vẫn được lưu. Thứ hộp thư đi giữ là tin."),
    fixGuards: ["outbox"],
  }),
  storyLesson("07-bank-psp", "ch07-bank-timeout", {
    learns: [
      { id: "core", en: "Why no answer from the bank means unknown, not declined", vi: "Vì sao ngân hàng không trả lời nghĩa là chưa biết, không phải bị từ chối" },
      { id: "ask", en: "How asking the bank gets a payment out of unknown", vi: "Hỏi lại ngân hàng đưa lần trả ra khỏi trạng thái chưa biết như thế nào" },
      { id: "dup", en: "Why duplicate bank news must not take the money twice", vi: "Vì sao tin ngân hàng trùng không được lấy tiền hai lần" },
    ],
    problem: {
      title: t("The bank goes quiet", "Ngân hàng im lặng"),
      body: t(
        "The customer pays 2,500. The app server asks Acme Bank, then waits. The bank may already have taken the money, but the answer never comes back in time. Watch the request wait, then give up. After that, look at the money board: the customer may already be poorer, and the shop may already be richer.",
        "Khách trả 2.500. Máy chủ ứng dụng hỏi Acme Bank, rồi chờ. Ngân hàng có thể đã lấy tiền, nhưng câu trả lời không về kịp. Xem yêu cầu chờ, rồi bỏ cuộc. Sau đó nhìn bảng tiền: khách có thể đã ít tiền hơn, cửa hàng có thể đã nhiều tiền hơn.",
      ),
      change: t("The bank is now on the path. Silence is not a no.", "Ngân hàng giờ nằm trên đường đi. Im lặng không phải là không."),
      keyIdea: t("A missing answer is a third state: unknown.", "Không có câu trả lời là trạng thái thứ ba: chưa biết."),
    },
    predictTitle: t("Does a timeout mean failed?", "Hết giờ chờ có nghĩa là thất bại không?"),
    predictBody: t(
      "The wait ran out. Guess whether you already know the payment failed, then watch the money board.",
      "Giờ chờ đã hết. Đoán xem bạn đã biết lần trả thất bại chưa, rồi nhìn bảng tiền.",
    ),
    predictIdea: t("Unknown is not the same as declined.", "Chưa biết không phải là bị từ chối."),
    predict: {
      kind: "predict",
      prompt: t("After the wait runs out, do you know the payment failed?", "Sau khi hết giờ chờ, bạn đã biết lần trả thất bại chưa?"),
      options: [
        { id: "yes", text: t("Yes, timeout means failed", "Có, hết giờ nghĩa là thất bại"), correct: false, feedback: t("The bank may still approve later.", "Ngân hàng vẫn có thể duyệt sau.") },
        { id: "no", text: t("No — the result is unknown", "Chưa — kết quả chưa biết"), correct: true, feedback: t("Unknown is its own state.", "Chưa biết là một trạng thái riêng.") },
      ],
    },
    whyTitle: t("Why charging again is the wrong repair", "Vì sao trừ lại là cách sửa sai"),
    whyBody: t(
      "If the first charge already succeeded, a second charge takes the money twice. The timeout did not prove the first charge failed.",
      "Nếu lần trừ đầu đã thành công, lần trừ thứ hai lấy tiền hai lần. Hết giờ chờ không chứng minh lần trừ đầu thất bại.",
    ),
    whyIdea: t("Do not start a new charge while the first one is still unknown.", "Đừng mở lần trừ mới khi lần đầu vẫn chưa biết."),
    why: why(
      t("Why is charging again the wrong answer to a timeout?", "Vì sao trừ lại là câu trả lời sai khi hết giờ chờ?"),
      t("The first charge may already have succeeded", "Lần trừ đầu có thể đã thành công"),
      t("Timeouts always mean the bank is down", "Hết giờ luôn nghĩa là ngân hàng sập"),
      t("Unknown is not failure.", "Chưa biết không phải thất bại."),
      t("The bank can still answer later.", "Ngân hàng vẫn có thể trả lời sau."),
    ),
    fix: {
      title: t("Ask the bank, and ignore duplicate news", "Hỏi lại ngân hàng, và bỏ tin trùng"),
      body: t(
        "Turn on status checks and duplicate protection. Asking the bank finds out whether the first charge succeeded. Ignoring a repeated bank message keeps the money from moving twice.",
        "Bật hỏi trạng thái và chống tin trùng. Hỏi ngân hàng để biết lần trừ đầu đã thành công chưa. Bỏ tin ngân hàng lặp lại để tiền không chuyển hai lần.",
      ),
      change: t("A status checker appears. Duplicate bank news is ignored.", "Bộ hỏi trạng thái xuất hiện. Tin ngân hàng trùng bị bỏ."),
      keyIdea: t("Ask for the status. Do not invent a second charge.", "Hỏi trạng thái. Đừng tự tạo lần trừ thứ hai."),
    },
    whatIfTitle: t("If every bank message is accepted", "Nếu nhận mọi tin ngân hàng"),
    whatIfBody: t(
      "Asking the bank can leave unknown. The same approval can still arrive twice. Those are two different holes.",
      "Hỏi ngân hàng có thể đưa lần trả ra khỏi chưa biết. Cùng một lần duyệt vẫn có thể tới hai lần. Đó là hai lỗ hổng khác nhau.",
    ),
    whatIfIdea: t("Status checks and duplicate protection do different jobs.", "Hỏi trạng thái và chống trùng làm hai việc khác nhau."),
    whatIf: why(
      t("If you ask the bank but accept every bank message, what breaks?", "Nếu hỏi ngân hàng nhưng nhận mọi tin ngân hàng, cái gì vỡ?"),
      t("The same approval can take the money twice", "Cùng một lần duyệt có thể lấy tiền hai lần"),
      t("The payment stays unknown forever", "Lần trả kẹt chưa biết mãi"),
      t("Asking finds the status. Duplicate protection keeps one charge.", "Hỏi để biết trạng thái. Chống trùng giữ một lần trừ."),
      t("Asking is what leaves unknown.", "Chính việc hỏi đưa lần trả ra khỏi chưa biết."),
    ),
    labTitle: t("Turn the two protections on and off", "Bật tắt hai lớp bảo vệ"),
    lab: t(
      "Turn status checks and duplicate protection on and off. Watch the payment status and the number of charges.",
      "Bật tắt hỏi trạng thái và chống tin trùng. Nhìn trạng thái lần trả và số lần trừ.",
    ),
    labIdea: t("Leaving unknown and charging once are two separate results.", "Ra khỏi chưa biết và chỉ trừ một lần là hai kết quả riêng."),
    fixGuards: ["statusPoll", "webhookDedup"],
  }),
  storyLesson("08-reconciliation", undefined, {
    learns: [
      { id: "core", en: "Why a silent checker does not make the books correct", vi: "Vì sao bộ kiểm im lặng không làm sổ đúng" },
      { id: "compare", en: "How to read a ledger amount next to a bank statement", vi: "Đọc số trên sổ cạnh số trên sao kê như thế nào" },
      { id: "find", en: "When a double charge is found if nobody compares the books", vi: "Khi nào phát hiện trừ hai lần nếu không ai so sổ" },
    ],
    problem: {
      title: t("Nobody compared the books", "Không ai so sổ"),
      body: t(
        "The shop ledger says 7,000. The Acme Bank statement says 10,000. Both numbers can sit there for days if nobody puts them side by side. Watch the two sources meet at the checker, then look at the gap.",
        "Sổ cửa hàng ghi 7.000. Sao kê Acme Bank ghi 10.000. Hai số có thể nằm đó nhiều ngày nếu không ai đặt chúng cạnh nhau. Xem hai nguồn gặp nhau ở bộ đối chiếu, rồi nhìn chỗ lệch.",
      ),
      change: t("Follow the ledger amount and the bank amount into the checker.", "Theo số trên sổ và số trên sao kê vào bộ đối chiếu."),
      keyIdea: t("A quiet system can still be wrong.", "Hệ thống im lặng vẫn có thể sai."),
    },
    predictTitle: t("If nobody checks, is the ledger correct?", "Nếu không ai kiểm, sổ đã đúng chưa?"),
    predictBody: t(
      "The checker is off, so no alarm sounds. Guess whether that silence means the books are right.",
      "Bộ kiểm đang tắt, nên không có báo động. Đoán xem sự im lặng đó có nghĩa là sổ đã đúng không.",
    ),
    predictIdea: t("No alarm is not the same as a matching statement.", "Không báo động không phải là sao kê đã khớp."),
    predict: {
      kind: "predict",
      prompt: t("If the checker is off, is the ledger correct?", "Nếu tắt bộ kiểm, sổ đã đúng chưa?"),
      options: [
        { id: "yes", text: t("Yes, no alarm means correct", "Có, không báo động nghĩa là đúng"), correct: false, feedback: t("A missing check cannot repair money.", "Thiếu kiểm không sửa được tiền.") },
        { id: "no", text: t("No — the mistake is only hidden", "Không — lỗi chỉ bị che"), correct: true, feedback: t("Not looking is not the same as being correct.", "Không nhìn không phải là đã đúng.") },
      ],
    },
    whyTitle: t("When a double charge is finally seen", "Khi nào lần trừ hai lần mới bị thấy"),
    whyBody: t(
      "If the app never compares the ledger with the bank, the mismatch waits for a person: the customer, or someone reading the statement.",
      "Nếu app không bao giờ so sổ với ngân hàng, chỗ lệch chờ một người: khách, hoặc người đọc sao kê.",
    ),
    whyIdea: t("Reconciliation is the last net after the payment has already moved.", "Đối chiếu là lưới cuối, sau khi tiền đã chuyển."),
    why: why(
      t("If nobody compares the books, when is a double charge found?", "Nếu không ai so sổ, lúc nào phát hiện trừ hai lần?"),
      t("When the customer or the bank statement disagrees", "Khi khách hoặc sao kê ngân hàng không khớp"),
      t("At the next deploy", "Ở lần đưa bản mới"),
      t("The comparison is what finds the gap.", "Chính lần đối chiếu tìm ra chỗ lệch."),
      t("A deploy does not compare statements.", "Đưa bản mới không so sao kê."),
    ),
    fix: {
      title: t("Compare the two amounts", "So hai số tiền"),
      body: t(
        "Put 7,000 from the ledger next to 10,000 from the bank. The gap is 3,000. That difference is a real mismatch, not a missing green light.",
        "Đặt 7.000 trên sổ cạnh 10.000 trên sao kê. Chỗ lệch là 3.000. Khác nhau đó là lệch thật, không phải thiếu đèn xanh.",
      ),
      change: t("The checker now shows both amounts side by side.", "Bộ đối chiếu giờ hiện cả hai số cạnh nhau."),
      keyIdea: t("Name the gap in money, not in slogans.", "Gọi tên chỗ lệch bằng số tiền, không bằng khẩu hiệu."),
    },
    whatIfTitle: t("If the bank has a payment the ledger missed", "Nếu ngân hàng có lần trả mà sổ bỏ sót"),
    whatIfBody: t(
      "A mismatch can go either way. The bank can show money the ledger never wrote, or the ledger can show money the bank never moved.",
      "Chỗ lệch có thể theo cả hai chiều. Ngân hàng có thể hiện tiền mà sổ chưa ghi, hoặc sổ ghi tiền mà ngân hàng chưa chuyển.",
    ),
    whatIfIdea: t("Each mismatch needs a side: ledger only, or bank only.", "Mỗi chỗ lệch cần một phía: chỉ có trên sổ, hoặc chỉ có trên sao kê."),
    whatIf: why(
      t("If the statement shows a payment the ledger does not, where is the hole?", "Nếu sao kê có lần trả mà sổ không có, lỗ hổng nằm ở đâu?"),
      t("The ledger missed a payment the bank already moved", "Sổ bỏ sót một lần trả mà ngân hàng đã chuyển"),
      t("The customer paid the wrong shop", "Khách trả nhầm cửa hàng"),
      t("The bank moved money the books never recorded.", "Ngân hàng đã chuyển tiền mà sổ chưa ghi."),
      t("This chapter is about matching two records, not a wrong shop.", "Chương này nói về khớp hai bản ghi, không phải nhầm cửa hàng."),
    ),
    labTitle: t("Sort the mismatches", "Phân loại các chỗ lệch"),
    lab: t(
      "Sort each mismatch. Watch which amount belongs to the ledger and which belongs to the bank.",
      "Phân loại từng chỗ lệch. Xem số nào thuộc sổ, số nào thuộc ngân hàng.",
    ),
    labIdea: t("A match is two records of the same payment, not two copies of one screen.", "Khớp là hai bản ghi của cùng một lần trả, không phải hai bản sao của một màn hình."),
    fixGuards: [],
  }),
  storyLesson("09-settlement", "ch09-settlement", {
    learns: [
      { id: "core", en: "Why fees change what the shop actually receives", vi: "Vì sao phí làm đổi số tiền cửa hàng thật sự nhận" },
      { id: "once", en: "Why a fee must be written once", vi: "Vì sao phí phải được ghi một lần" },
      { id: "refund", en: "Why a partial refund does not automatically return the fee", vi: "Vì sao hoàn một phần không tự trả lại khoản phí" },
    ],
    problem: {
      title: t("The shop does not keep the full payment", "Cửa hàng không giữ đủ lần trả"),
      body: t(
        "The customer pays 10,000. A fee of 300 is taken. Later 2,000 is refunded. Watch the shop's money after the payment, after the fee, and after the partial refund. The shop does not keep the full 10,000.",
        "Khách trả 10.000. Một khoản phí 300 bị lấy. Sau đó hoàn 2.000. Xem tiền cửa hàng sau lần trả, sau phí, và sau hoàn một phần. Cửa hàng không giữ đủ 10.000.",
      ),
      change: t("Follow the payment, the fee, and the shop's remaining money.", "Theo lần trả, khoản phí, và tiền còn lại của cửa hàng."),
      keyIdea: t("The amount the customer paid is not the amount the shop keeps.", "Số khách trả không phải số cửa hàng giữ."),
    },
    predictTitle: t("If the fee is written twice", "Nếu phí bị ghi hai lần"),
    predictBody: t(
      "The customer still paid 10,000. Guess whether a second fee write makes the shop short.",
      "Khách vẫn trả 10.000. Đoán xem lần ghi phí thứ hai có làm cửa hàng bị thiếu không.",
    ),
    predictIdea: t("A second fee write takes shop money even if the customer amount stays the same.", "Lần ghi phí thứ hai lấy tiền cửa hàng dù số tiền khách không đổi."),
    predict: {
      kind: "predict",
      prompt: t("If the fee is written twice, is the shop short?", "Nếu phí bị ghi hai lần, cửa hàng có bị thiếu không?"),
      options: [
        { id: "yes", text: t("Yes — each fee write takes shop money", "Có — mỗi lần ghi phí lấy tiền cửa hàng"), correct: true, feedback: t("Two writes of 300 take 600 from the shop.", "Hai lần ghi 300 lấy 600 của cửa hàng.") },
        { id: "no", text: t("No, the customer paid extra", "Không, khách đã trả thêm"), correct: false, feedback: t("The customer amount did not change.", "Số tiền khách không đổi.") },
      ],
    },
    whyTitle: t("Why the shop can lose two fees", "Vì sao cửa hàng có thể mất hai lần phí"),
    whyBody: t(
      "The fee is its own write. If that write runs twice, the shop pays twice. The customer is not the one who paid extra.",
      "Phí là một lần ghi riêng. Nếu lần ghi đó chạy hai lần, cửa hàng trả hai lần. Khách không phải người trả thêm.",
    ),
    whyIdea: t("A fee needs the same once-only care as a payment.", "Phí cũng cần được ghi đúng một lần, giống lần trả."),
    why: why(
      t("Why can the shop be short by two fees?", "Vì sao cửa hàng có thể thiếu hai lần phí?"),
      t("The fee was written twice", "Phí bị ghi hai lần"),
      t("The customer paid twice", "Khách trả hai lần"),
      t("The fee must be written once.", "Phí phải được ghi một lần."),
      t("The customer amount did not change.", "Số tiền khách không đổi."),
    ),
    fix: {
      title: t("Write the fee once", "Ghi phí một lần"),
      body: t(
        "Turn on fee netting. Watch the shop receive 10,000 minus one fee of 300, not two.",
        "Bật đối trừ phí. Xem cửa hàng nhận 10.000 trừ một lần phí 300, không phải hai lần.",
      ),
      change: t("The fee is now taken once.", "Phí giờ chỉ bị lấy một lần."),
      keyIdea: t("Netting means the shop keeps the payment minus one fee.", "Đối trừ nghĩa là cửa hàng giữ lần trả trừ một lần phí."),
    },
    whatIfTitle: t("A partial refund and the fee", "Hoàn một phần và khoản phí"),
    whatIfBody: t(
      "Refunding 2,000 returns part of the payment. The 300 fee does not come back unless a separate rule writes that return.",
      "Hoàn 2.000 trả lại một phần lần trả. Khoản phí 300 không tự về nếu không có quy tắc riêng ghi lần trả phí đó.",
    ),
    whatIfIdea: t("A refund of the payment is not automatically a refund of the fee.", "Hoàn lần trả không tự động là hoàn phí."),
    whatIf: why(
      t("Does a partial refund automatically return the whole fee?", "Hoàn một phần có tự trả lại cả khoản phí không?"),
      t("Only if the fee rule says so", "Chỉ khi quy tắc phí nói vậy"),
      t("Always, automatically", "Luôn luôn, tự động"),
      t("Returning a fee is a separate write.", "Trả lại phí là một lần ghi riêng."),
      t("Nothing returns a fee unless you write it.", "Không có gì trả phí nếu bạn không ghi."),
    ),
    labTitle: t("Turn fee netting on and off", "Bật tắt đối trừ phí"),
    lab: t(
      "Turn fee netting on and off. Watch the shop's money after the fee and the partial refund.",
      "Bật tắt đối trừ phí. Nhìn tiền cửa hàng sau phí và sau hoàn một phần.",
    ),
    labIdea: t("Watch the shop, not only the customer.", "Nhìn cửa hàng, không chỉ nhìn khách."),
    fixGuards: ["feeNetting"],
  }),
  storyLesson("10-fraud", "ch10-fraud", {
    learns: [
      { id: "core", en: "Why many small charges can still be an attack", vi: "Vì sao nhiều khoản nhỏ vẫn có thể là tấn công" },
      { id: "count", en: "Why an amount cap is not enough without a burst count", vi: "Vì sao hạn mức số tiền chưa đủ nếu không đếm chuỗi" },
      { id: "cost", en: "The cost of tightening a fraud rule too far", vi: "Cái giá khi siết luật gian lận quá tay" },
    ],
    problem: {
      title: t("A burst of small charges", "Một chuỗi khoản nhỏ"),
      body: t(
        "A stolen card is tested with many small charges. Each one sits under the amount cap, so each one looks ordinary. Together they are a burst. One tester can send many charges. Watch the packets arrive at the risk check and the app server, and notice that the crowd on the client tile does not grow with the burst.",
        "Thẻ gian được thử bằng nhiều khoản nhỏ. Mỗi khoản nằm dưới hạn mức, nên từng khoản trông bình thường. Cùng nhau chúng thành một chuỗi. Một người thử có thể gửi nhiều khoản. Xem các gói tin tới bộ kiểm rủi ro và máy chủ ứng dụng, và để ý đám người trên ô khách không tăng theo chuỗi.",
      ),
      change: t("Follow the burst from the card tester to the risk check.", "Theo chuỗi từ người thử thẻ tới bộ kiểm rủi ro."),
      keyIdea: t("One person can send many charges. Count the charges, not the people.", "Một người có thể gửi nhiều khoản. Đếm khoản, đừng đếm người."),
    },
    predictTitle: t("Is a small charge always safe?", "Khoản nhỏ có luôn an toàn không?"),
    predictBody: t(
      "Every charge is under the cap. Guess whether the burst as a whole is still safe.",
      "Mọi khoản đều dưới hạn mức. Đoán xem cả chuỗi đó còn an toàn không.",
    ),
    predictIdea: t("The signal can be the count, not the size of one charge.", "Tín hiệu có thể là số lần, không phải độ lớn của một khoản."),
    predict: {
      kind: "predict",
      prompt: t("If every charge is under the cap, is the burst safe?", "Nếu mọi khoản đều dưới hạn mức, chuỗi đó đã an toàn chưa?"),
      options: [
        { id: "yes", text: t("Yes, each charge looks ordinary", "Có, từng khoản trông bình thường"), correct: false, feedback: t("The count of charges can still be an attack.", "Số lần trừ vẫn có thể là tấn công.") },
        { id: "no", text: t("No — the burst itself is the signal", "Chưa — chính chuỗi đó là tín hiệu"), correct: true, feedback: t("Count matters, not only size.", "Số lần cũng quan trọng, không chỉ độ lớn.") },
      ],
    },
    whyTitle: t("Why an amount cap is not enough", "Vì sao hạn mức số tiền chưa đủ"),
    whyBody: t(
      "A cap only looks at one charge. A tester who stays under the cap can still send charge after charge.",
      "Hạn mức chỉ nhìn một khoản. Người thử ở dưới hạn mức vẫn có thể gửi hết khoản này tới khoản khác.",
    ),
    whyIdea: t("A burst rule counts attempts in a short time.", "Luật chuỗi đếm số lần trong một khoảng ngắn."),
    why: why(
      t("Why is an amount cap not enough?", "Vì sao chỉ hạn mức số tiền là chưa đủ?"),
      t("Many small charges can still be a burst", "Nhiều khoản nhỏ vẫn là một chuỗi"),
      t("Caps only work in dollars", "Hạn mức chỉ chạy với đô la"),
      t("A burst rule counts attempts, not just size.", "Luật chuỗi đếm số lần, không chỉ độ lớn."),
      t("The currency is unrelated.", "Loại tiền không liên quan."),
    ),
    fix: {
      title: t("Count the burst", "Đếm chuỗi"),
      body: t(
        "Turn on the burst rule and the amount cap. The first small charges can pass. Later charges in the same burst get blocked.",
        "Bật luật chuỗi và hạn mức. Các khoản nhỏ đầu có thể đi qua. Các khoản sau trong cùng chuỗi bị chặn.",
      ),
      change: t("The risk check now counts how many charges arrived.", "Bộ kiểm rủi ro giờ đếm đã có bao nhiêu khoản."),
      keyIdea: t("The later charges fail because of the count, not because one charge grew.", "Các khoản sau bị chặn vì số lần, không phải vì một khoản lớn lên."),
    },
    whatIfTitle: t("If the rule is tightened too far", "Nếu siết luật quá tay"),
    whatIfBody: t(
      "A stricter rule can catch more attacks. It can also block a real customer who pays a few times in a row.",
      "Luật chặt hơn có thể bắt thêm tấn công. Nó cũng có thể chặn khách thật trả vài lần liên tiếp.",
    ),
    whatIfIdea: t("Every fraud rule has a cost in blocked good payments.", "Mọi luật gian lận đều có cái giá là chặn nhầm lần trả tốt."),
    whatIf: why(
      t("What happens if the rule is tightened too far?", "Siết luật quá tay thì sao?"),
      t("Real customers get blocked", "Khách thật bị chặn"),
      t("Fraud becomes impossible forever", "Gian lận biến mất mãi"),
      t("Blocking good customers is the cost.", "Chặn khách thật là cái giá."),
      t("Attackers change pattern.", "Kẻ tấn công đổi cách."),
    ),
    labTitle: t("Turn the two rules on and off", "Bật tắt hai luật"),
    lab: t(
      "Turn the burst rule and the amount cap on and off. Watch which charges pass.",
      "Bật tắt luật chuỗi và hạn mức. Xem khoản nào đi qua.",
    ),
    labIdea: t("Watch the later charges, not only the first one.", "Nhìn các khoản sau, không chỉ khoản đầu."),
    fixGuards: ["velocityRule", "amountCap"],
  }),
  storyLesson("11-compliance", undefined, {
    learns: [
      { id: "core", en: "Why a card number on your server pulls that server into scope", vi: "Vì sao số thẻ vào máy chủ thì máy chủ đó bị kéo vào phạm vi kiểm soát" },
      { id: "token", en: "How swapping the card number for a token changes the request", vi: "Đổi số thẻ thành mã thay thế làm yêu cầu đổi hình thế nào" },
      { id: "logs", en: "Why a log line can bring card data back into scope", vi: "Vì sao một dòng nhật ký có thể đưa dữ liệu thẻ trở lại phạm vi" },
    ],
    problem: {
      title: t("One card-number field", "Một ô số thẻ"),
      body: t(
        "The browser sends a card number toward PayX. If your app server sees that number, that server is in the card-data scope. Watch the request path from the browser, through the card swap, to the app server.",
        "Trình duyệt gửi số thẻ về phía PayX. Nếu máy chủ ứng dụng của bạn nhìn thấy dãy số đó, máy chủ đó nằm trong phạm vi dữ liệu thẻ. Xem đường đi của yêu cầu từ trình duyệt, qua bộ đổi thẻ, tới máy chủ ứng dụng.",
      ),
      change: t("Follow the card number from the browser toward the app server.", "Theo số thẻ từ trình duyệt tới máy chủ ứng dụng."),
      keyIdea: t("Scope follows what a server can see.", "Phạm vi đi theo thứ máy chủ nhìn thấy."),
    },
    predictTitle: t("If the app server never sees the card", "Nếu máy chủ ứng dụng không bao giờ thấy thẻ"),
    predictBody: t(
      "Guess whether a payment server is in scope just because it handles payments, or only when it can see card data.",
      "Đoán xem máy chủ thanh toán nằm trong phạm vi chỉ vì nó xử lý thanh toán, hay chỉ khi nó nhìn thấy dữ liệu thẻ.",
    ),
    predictIdea: t("Handling a token is not the same as seeing a card number.", "Xử lý mã thay thế không phải là nhìn thấy số thẻ."),
    predict: {
      kind: "predict",
      prompt: t("If the app server never sees the card number, is that server still in the card-data scope?", "Nếu máy chủ ứng dụng không bao giờ thấy số thẻ, máy chủ đó còn nằm trong phạm vi dữ liệu thẻ không?"),
      options: [
        { id: "yes", text: t("Yes, every payment server is in scope", "Có, mọi máy chủ thanh toán đều trong phạm vi"), correct: false, feedback: t("Scope follows the card data.", "Phạm vi đi theo dữ liệu thẻ.") },
        { id: "no", text: t("No — scope follows what the server can see", "Không — phạm vi đi theo thứ máy chủ nhìn thấy"), correct: true, feedback: t("Keep the card number off your server.", "Giữ số thẻ khỏi máy chủ của bạn.") },
      ],
    },
    whyTitle: t("Why one field pulls the server in", "Vì sao một ô kéo máy chủ vào"),
    whyBody: t(
      "The card number is the secret. Any machine that can read it must be controlled as if it holds that secret.",
      "Số thẻ là bí mật. Máy nào đọc được nó cũng phải được kiểm soát như đang giữ bí mật đó.",
    ),
    whyIdea: t("The digits are the secret, not the label on the field.", "Dãy số mới là bí mật, không phải nhãn của ô."),
    why: why(
      t("Why does one card-number field pull the system into scope?", "Vì sao một ô số thẻ kéo cả hệ thống vào phạm vi?"),
      t("Anything that can see card data must be controlled", "Mọi thứ nhìn thấy dữ liệu thẻ đều phải được kiểm soát"),
      t("The field is only a label", "Ô đó chỉ là nhãn"),
      t("Scope follows the data.", "Phạm vi đi theo dữ liệu."),
      t("The digits are the secret.", "Dãy số mới là bí mật."),
    ),
    fix: {
      title: t("Swap the card number for a token", "Đổi số thẻ thành mã thay thế"),
      body: t(
        "The card swap sees the card number. The app server receives a token and stores the payment with that token. Watch the request change shape before it reaches your server.",
        "Bộ đổi thẻ nhìn thấy số thẻ. Máy chủ ứng dụng nhận một mã thay thế và lưu lần trả bằng mã đó. Xem yêu cầu đổi hình trước khi tới máy chủ của bạn.",
      ),
      change: t("The card number stops before the app server.", "Số thẻ dừng lại trước máy chủ ứng dụng."),
      keyIdea: t("Your server should store the token, not the card number.", "Máy chủ của bạn nên lưu mã thay thế, không lưu số thẻ."),
    },
    whatIfTitle: t("If the log still holds the card", "Nếu nhật ký vẫn giữ số thẻ"),
    whatIfBody: t(
      "Swapping the card on the request path is not enough if a log line still writes the card number or the security code.",
      "Đổi thẻ trên đường đi của yêu cầu chưa đủ nếu một dòng nhật ký vẫn ghi số thẻ hoặc mã bảo mật.",
    ),
    whatIfIdea: t("A log is part of the system. It can pull card data back into scope.", "Nhật ký là một phần của hệ thống. Nó có thể đưa dữ liệu thẻ trở lại phạm vi."),
    whatIf: why(
      t("Is logging the request body safe after the swap?", "Ghi nhật ký nội dung yêu cầu sau khi đổi mã có an toàn không?"),
      t("Only if the body no longer contains the card number or security code", "Chỉ khi nội dung không còn số thẻ hay mã bảo mật"),
      t("Logs are always out of scope", "Nhật ký luôn ngoài phạm vi"),
      t("A log line can bring card data back.", "Một dòng nhật ký có thể đưa dữ liệu thẻ trở lại."),
      t("Logs are part of the system.", "Nhật ký là một phần của hệ thống."),
    ),
    labTitle: t("Add or remove card fields", "Thêm hoặc bỏ các ô thẻ"),
    lab: t(
      "Add or remove the card number, the security code, and the token. Watch the scope change.",
      "Thêm hoặc bỏ số thẻ, mã bảo mật, và mã thay thế. Xem phạm vi đổi.",
    ),
    labIdea: t("The scope light follows the fields the server can see.", "Đèn phạm vi đi theo các ô máy chủ nhìn thấy."),
    fixGuards: [],
  }),
  storyLesson("12-chaos", "ch12-chaos", {
    learns: [
      { id: "core", en: "Why retries and bank messages together can charge twice", vi: "Vì sao gửi lại và tin ngân hàng cùng lúc có thể trừ hai lần" },
      { id: "min", en: "The smallest set of protections for those two faults", vi: "Tập bảo vệ nhỏ nhất cho hai lỗi đó" },
      { id: "outbox", en: "Why a crash after save still needs the news to survive", vi: "Vì sao máy dừng sau khi lưu vẫn cần tin phải còn" },
    ],
    problem: {
      title: t("Retries and bank news together", "Gửi lại và tin ngân hàng cùng lúc"),
      body: t(
        "The customer starts with 30,000. The app retries the same payment, and Acme Bank sends news, sometimes together. Each fault alone is familiar from earlier chapters. Together they can charge twice. One customer can send many retries. Watch the packets, then look at the money board before and after.",
        "Khách bắt đầu với 30.000. App gửi lại cùng lần trả, và Acme Bank gửi tin, đôi khi cùng lúc. Từng lỗi riêng thì đã gặp ở các chương trước. Cùng lúc thì có thể trừ hai lần. Một khách có thể gửi nhiều lần lại. Xem các gói tin, rồi nhìn bảng tiền trước và sau.",
      ),
      change: t("Follow retries and bank news into the same payment.", "Theo lần gửi lại và tin ngân hàng vào cùng một lần trả."),
      keyIdea: t("Two familiar faults can land on the same payment.", "Hai lỗi quen có thể cùng rơi vào một lần trả."),
    },
    predictTitle: t("Can this run charge twice?", "Lần chạy này có thể trừ hai lần không?"),
    predictBody: t(
      "No protection is on. Guess whether a retry and a repeated bank message can both take money.",
      "Chưa bật lớp bảo vệ nào. Đoán xem lần gửi lại và tin ngân hàng lặp có thể cùng lấy tiền không.",
    ),
    predictIdea: t("The two faults add up. They do not cancel each other.", "Hai lỗi cộng lại. Chúng không triệt tiêu nhau."),
    predict: {
      kind: "predict",
      prompt: t("With no protection, can this run charge twice?", "Không có lớp bảo vệ, lần chạy này có thể trừ hai lần không?"),
      options: [
        { id: "yes", text: t("Yes — retries and duplicate bank news both charge", "Có — gửi lại và tin ngân hàng trùng đều trừ tiền"), correct: true, feedback: t("Retries and duplicate bank news both create extra charges.", "Gửi lại và tin ngân hàng trùng đều tạo thêm lần trừ.") },
        { id: "no", text: t("No, one problem cancels the other", "Không, lỗi này triệt tiêu lỗi kia"), correct: false, feedback: t("The two faults add up.", "Hai lỗi cộng lại.") },
      ],
    },
    whyTitle: t("The smallest set that covers both faults", "Tập nhỏ nhất che cả hai lỗi"),
    whyBody: t(
      "A retry needs a payment name. Duplicate bank news needs duplicate protection. A longer wait does not do either job.",
      "Lần gửi lại cần tên lần trả. Tin ngân hàng trùng cần chống trùng. Chờ lâu hơn không làm được việc nào trong hai việc đó.",
    ),
    whyIdea: t("Each fault needs its own protection.", "Mỗi lỗi cần lớp bảo vệ riêng."),
    why: why(
      t("Which protections are the minimum here?", "Lớp bảo vệ tối thiểu ở đây là gì?"),
      t("A payment name for retries, and duplicate protection for bank news", "Tên lần trả cho lần gửi lại, và chống trùng cho tin ngân hàng"),
      t("A longer wait", "Chờ lâu hơn"),
      t("Each fault needs its own protection.", "Mỗi lỗi cần lớp bảo vệ riêng."),
      t("Waiting longer does not drop duplicates.", "Chờ lâu hơn không bỏ tin trùng."),
    ),
    fix: {
      title: t("Turn on both protections", "Bật cả hai lớp bảo vệ"),
      body: t(
        "Turn on the payment name and duplicate protection. Watch the retry reuse the stored answer, and watch the repeated bank news get ignored. The customer should be charged once.",
        "Bật tên lần trả và chống trùng. Xem lần gửi lại dùng câu trả lời đã lưu, và xem tin ngân hàng lặp bị bỏ. Khách phải chỉ bị trừ một lần.",
      ),
      change: t("Retries reuse the stored answer. Duplicate bank news is ignored.", "Lần gửi lại dùng câu trả lời đã lưu. Tin ngân hàng trùng bị bỏ."),
      keyIdea: t("One charge is the result that matters.", "Một lần trừ mới là kết quả cần nhìn."),
    },
    whatIfTitle: t("If the machine stops after the save", "Nếu máy dừng sau lần lưu"),
    whatIfBody: t(
      "Name and duplicate protection stop extra charges. They do not keep the news if the machine stops after save and before send.",
      "Tên lần trả và chống trùng chặn lần trừ thêm. Chúng không giữ tin nếu máy dừng sau khi lưu và trước khi gửi.",
    ),
    whatIfIdea: t("Keeping the news is a separate job from charging once.", "Giữ tin là việc riêng, khác với việc chỉ trừ một lần."),
    whatIf: why(
      t("If the machine stops after save but before send, what else is required?", "Nếu máy dừng sau khi lưu nhưng trước khi gửi, cần thêm gì?"),
      t("An outbox, so the news is not lost", "Hộp thư đi, để tin không bị mất"),
      t("A second charge", "Một lần trừ nữa"),
      t("Keeping the news is a separate job.", "Giữ tin là việc riêng."),
      t("Charging again makes the books worse.", "Trừ thêm làm sổ tệ hơn."),
    ),
    labTitle: t("Turn the protections on and off", "Bật tắt các lớp bảo vệ"),
    lab: t(
      "Turn the payment name and duplicate protection on and off. Watch the charges and the money board.",
      "Bật tắt tên lần trả và chống trùng. Nhìn số lần trừ và bảng tiền.",
    ),
    labIdea: t("The same payment should stay at one charge when both protections are on.", "Cùng lần trả phải chỉ bị trừ một lần khi cả hai lớp bảo vệ đang bật."),
    fixGuards: ["idemKey", "webhookDedup"],
  }),
);

function addTermStep(
  slug: string,
  afterId: string,
  term: { id: string; name: I18n; def: I18n },
  step: { id: string; title: I18n; body: I18n; change: I18n; question: Question; learns?: string[] },
) {
  const lesson = LESSONS.find((item) => item.slug === slug);
  if (!lesson || lesson.steps.some((item) => item.id === step.id)) return;
  lesson.terms = [...(lesson.terms ?? []), { id: term.id, name: term.name, def: term.def }];
  const at = lesson.steps.findIndex((item) => item.id === afterId);
  if (at < 0) return;
  const taught = new Set(lesson.steps.slice(0, at + 1).flatMap((item) => item.learns ?? []));
  const insertAt = lesson.learns.findIndex((item) => !taught.has(item.id));
  const termLearn = {
    id: term.id,
    text: t(`What ${term.name.en} is, and why this chapter needs it`, `${term.name.vi} là gì, và vì sao chương này cần nó`),
  };
  lesson.learns =
    insertAt < 0
      ? [...lesson.learns, termLearn]
      : [...lesson.learns.slice(0, insertAt), termLearn, ...lesson.learns.slice(insertAt)];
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
      "A row lock makes the second withdrawal wait until the first write finishes, so it cannot spend an old balance.",
      "Khóa hàng bắt lần rút thứ hai chờ lần ghi thứ nhất xong, nên không tiêu số dư cũ.",
    ),
  },
  {
    id: "term-lock",
    title: t("What is a row lock?", "Khóa hàng là gì?"),
    body: t(
      "Two requests can both read 1,000 until one of them locks the balance row. After the lock, the second request waits and then reads the new number.",
      "Hai yêu cầu có thể cùng đọc 1.000 cho đến khi một bên khóa hàng số dư. Sau khi khóa, yêu cầu thứ hai chờ rồi mới đọc số mới.",
    ),
    change: t("The balance row is what both withdrawals fight over.", "Hàng số dư là thứ cả hai lần rút đang tranh."),
    question: why(
      t("Why does a row lock stop the second withdrawal from using an old read?", "Vì sao khóa hàng chặn lần rút thứ hai dùng số đọc cũ?"),
      t("The second request waits, then reads the balance after the first write", "Yêu cầu thứ hai chờ, rồi đọc số dư sau lần ghi đầu"),
      t("It hides the account number", "Nó che số tài khoản"),
      t("The lock is about order, not hiding.", "Khóa này nói về thứ tự, không phải che giấu."),
      t("Nothing here is a card number.", "Ở đây không có số thẻ."),
    ),
  },
);

addTermStep(
  "07-bank-psp",
  "problem",
  {
    id: "unknown",
    name: t("Unknown", "Chưa biết"),
    def: t(
      "A timeout means the bank might already have approved. It is not the same as a decline.",
      "Hết giờ chờ nghĩa là ngân hàng có thể đã duyệt. Đó không phải là từ chối.",
    ),
  },
  {
    id: "term-unknown",
    title: t("What does a timeout mean?", "Hết giờ chờ nghĩa là gì?"),
    body: t(
      "Acme Bank can stay silent after it has already moved 2,500. The app server then knows only that the wait ran out.",
      "Acme Bank có thể im lặng sau khi đã chuyển 2.500. Máy chủ ứng dụng lúc đó chỉ biết là giờ chờ đã hết.",
    ),
    change: t("The bank is on the diagram. Silence is not a decline.", "Ngân hàng có trên sơ đồ. Im lặng không phải từ chối."),
    question: why(
      t("After a timeout, what do you know about the charge?", "Sau khi hết giờ chờ, bạn biết gì về lần trừ?"),
      t("Nothing yet — it may have succeeded", "Chưa biết gì — nó có thể đã thành công"),
      t("It failed, so it is safe to charge again", "Nó thất bại, nên trừ lại là an toàn"),
      t("Unknown is its own state.", "Chưa biết là một trạng thái riêng."),
      t("A missing answer is not a no.", "Không có câu trả lời không phải là từ chối."),
    ),
  },
);

const outbox = LESSONS.find((l) => l.slug === "06-outbox");
outbox?.steps.splice(3, 0, {
  id: "order",
  tag: "question",
  title: t("Put the steps in order", "Sắp thứ tự các bước"),
  body: t(
    "The payment and the news must be saved together. Move the steps until that save happens before anyone tries to send.",
    "Lần trả và tin phải được lưu cùng nhau. Đưa các bước đến khi lần lưu đó xảy ra trước khi ai đó cố gửi.",
  ),
  sim: { scenario: "ch06-outbox", guards: ["outbox"], autoplay: true },
  question: {
    kind: "order",
    prompt: t("Which order survives a crash?", "Thứ tự nào sống sót sau khi máy dừng?"),
    items: [
      t("Save the payment and the outgoing news together", "Lưu lần trả và tin gửi đi cùng nhau"),
      t("The sender reads the saved news", "Người gửi đọc tin đã lưu"),
      t("Send the news to the next system", "Gửi tin tới hệ thống tiếp theo"),
    ],
    feedback: t(
      "The news is saved before anyone tries to send it.",
      "Tin đã được lưu trước khi ai đó cố gửi.",
    ),
  },
});

addTermStep(
  "06-outbox",
  "order",
  {
    id: "outbox",
    name: t("Outbox", "Hộp thư đi"),
    def: t(
      "A saved note, written with the payment, so a crash cannot lose the news.",
      "Một ghi chú được lưu cùng lần trả, để máy dừng không làm mất tin.",
    ),
  },
  {
    id: "term-outbox",
    title: t("What is an outbox?", "Hộp thư đi là gì?"),
    body: t(
      "Sending can fail after the payment is saved. A note written in the same save as the payment stays behind, so the sender can try again.",
      "Gửi có thể thất bại sau khi lần trả đã lưu. Ghi chú viết cùng lần lưu với lần trả thì còn lại, để người gửi thử lại.",
    ),
    change: t("The outbox and the sender appear beside the database.", "Hộp thư đi và người gửi xuất hiện cạnh cơ sở dữ liệu."),
    question: why(
      t("What does the outbox keep that a later send does not?", "Hộp thư đi giữ gì mà lần gửi sau đó không giữ?"),
      t("The news, saved with the payment", "Tin, được lưu cùng lần trả"),
      t("A copy of the customer's card number", "Bản sao số thẻ của khách"),
      t("If the save succeeds, the news is still there after a crash.", "Lưu thành công thì tin vẫn còn sau khi máy dừng."),
      t("Card data does not belong in the outbox.", "Dữ liệu thẻ không thuộc hộp thư đi."),
    ),
  },
);

const chaos = LESSONS.find((l) => l.slug === "12-chaos");
const chaosWhy = chaos?.steps.find((s) => s.id === "why");
if (chaosWhy) {
  chaosWhy.title = t("Pick the protections", "Chọn lớp bảo vệ");
  chaosWhy.body = t(
    "The run retries the same payment, and the bank can send the same news twice. Pick only the protections that stop those two faults. Extra switches do not count as the minimum.",
    "Lần chạy gửi lại cùng một lần trả, và ngân hàng có thể gửi cùng một tin hai lần. Chỉ chọn các lớp bảo vệ chặn hai lỗi đó. Công tắc thừa không được tính là tối thiểu.",
  );
  chaosWhy.sim = { scenario: "ch12-chaos", guards: [], autoplay: true };
  chaosWhy.question = {
    kind: "pickGuards",
    prompt: t(
      "Pick the smallest set that keeps the payment safe.",
      "Chọn tập nhỏ nhất để lần trả vẫn an toàn.",
    ),
    choices: [
      { id: "idemKey", text: t("Payment name", "Tên lần trả") },
      { id: "webhookDedup", text: t("Ignore duplicate bank news", "Bỏ tin ngân hàng trùng") },
      { id: "statusPoll", text: t("Ask the bank for status", "Hỏi ngân hàng trạng thái") },
    ],
    answer: ["idemKey", "webhookDedup"],
    feedback: t(
      "Retries need a name. Duplicate bank news needs duplicate protection. Asking for status does not stop either fault.",
      "Gửi lại cần tên. Tin ngân hàng trùng cần chống trùng. Hỏi trạng thái không chặn hai lỗi này.",
    ),
  };
}

export function getLesson(slug: string): Lesson | undefined {
  return LESSONS.find((l) => l.slug === slug);
}
