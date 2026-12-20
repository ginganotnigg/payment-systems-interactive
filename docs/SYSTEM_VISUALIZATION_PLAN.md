# System Visualization & "Why" Questions — Implementation Plan

> Mục tiêu: người học **nhìn thấy** các thành phần của hệ thống payment tương tác với nhau ra sao, **thấy ngay** điều gì thay đổi khi bật/tắt một cơ chế bảo vệ (guard) giữ một invariant, và **bị đặt câu hỏi "tại sao"** trước khi được cho đáp án.
>
> Tham khảo pattern: [designed-to-scale](https://designed-to-scale.vercel.app/#/) — sơ đồ hệ thống có gói tin chạy, HUD chỉ số ở trên, stepper từng bước ở dưới, thẻ bước bên phải gắn nhãn *VẤN ĐỀ / GIẢI PHÁP / TÌNH HUỐNG*, mỗi bước có deep link.

---

## 0. Hiện trạng (đọc từ repo)

| Vấn đề | Chỗ trong code | Hệ quả |
|---|---|---|
| Không có sơ đồ hệ thống — chỉ có `EventTimeline` (list text) + `InvariantBar` (pill) | `packages/ui-kit/src/*` | Người học không thấy Client / API / Ledger / Bank nói chuyện với nhau ra sao |
| **Toggle chỉ để trang trí** ở ch00, 05, 06, 07, 09, 10, 12: `onToggleChange` chỉ `setState`, hai nút Break/Fix luôn dùng config cố định | `apps/course/src/pages/Chapter0{0,5,6,7,9}Page.tsx`, `Chapter1{0,2}Page.tsx` | Bật/tắt toggle không thay đổi gì → trái ngược với mục tiêu "thêm/bớt rồi xem hệ quả" |
| Một toggle gộp nhiều cơ chế: ch07 (`statusPolling` + `webhookDedup`), ch10 (velocity + amount cap), ch12 (idempotency + dedup) | `scenarios/ch07-*.ts`, `ch10-*.ts`, `ch12-*.ts` | Không tách được "guard nào giữ invariant nào" |
| Ch04: lock chỉ bật khi idempotency bật | `ch04-idempotency.ts` → `acquireLock()` | Không demo được race *check-then-act* (có key store nhưng không có lock) — đây là câu hỏi "tại sao" hay nhất của chương |
| Invariant chỉ check **một lần ở cuối** | `Simulator.checkInvariants()` | Không chỉ ra được **thời điểm** và **thành phần** làm vỡ invariant |
| Event không có cấu trúc nguồn → đích; tên actor không thống nhất (`AcmeBank`, `Bank`, `Webhook`, `ApiServer`…) | `core/event-log.ts`, các scenario | Không thể vẽ gói tin chạy giữa các node |
| `LockStrategy = "optimistic"` có trong engine nhưng UI không dùng | `ch05-concurrency.ts` | Mất một so sánh hay (pessimistic vs optimistic) |
| Nội dung MDX là stub tiếng Anh, chưa được render; nhãn nút Break/Fix chỉ có tiếng Anh trên `/vi` | `content/vi/chapters/*.mdx`, các page | Chưa có phần "Hook → Concept → Why" |
| Không có câu hỏi / dự đoán nào | — | Người học bấm nút rồi đọc kết quả, không phải suy nghĩ |

---

## 1. Khái niệm cốt lõi: tách **Guard** khỏi **Invariant**

Thứ người học bật/tắt **không phải** bản thân invariant, mà là **cơ chế giữ invariant**. Plan tách ra hai khái niệm rõ ràng và hiển thị quan hệ giữa chúng:

- **Invariant** = luật không được vi phạm (`noDoubleCharge`, `ledgerBalanced`, `moneyConserved`, `noNegativeBalance`, `eventuallyPublished`, `merchantNetCorrect`, `fraudCaught`…).
  - `kind: "safety"` → check sau **mỗi** event (không bao giờ được sai, kể cả tạm thời).
  - `kind: "liveness"` → chỉ check ở cuối / sau deadline (vd. `eventuallyPublished`).
- **Guard** = cơ chế trong hệ thống (idempotency key, per-key lock, `SELECT … FOR UPDATE`, outbox, status polling, webhook dedup, velocity rule, tokenization…). Mỗi guard khai báo:
  - `protects: InvariantId[]` — giữ invariant nào
  - `adds: { nodes, edges }` — **thêm thành phần nào vào sơ đồ** khi bật
  - `cost` — đánh đổi (latency, storage, độ phức tạp) để dùng trong câu hỏi trade-off

Trên UI: bật/tắt guard → sơ đồ thêm/bớt node & cạnh → chạy lại cùng seed → invariant nào đổi màu, đổi **tại frame nào**, **ở node nào**.

> Phụ: thêm tuỳ chọn "tắt checker" (ẩn một invariant khỏi bảng theo dõi) ở chế độ Lab để dạy ý: *bug vẫn còn, chỉ là không ai thấy* — nối sang chương 8 (Đối soát).

---

## 2. Kiến trúc

```mermaid
flowchart LR
  subgraph sim-engine
    Topo[ScenarioDefinition\n topology + guards + invariants]
    Run[runScenario id, guards, faults]
    Trace[ScenarioTrace\n frames with balances + invariants]
    Topo --> Run --> Trace
  end
  subgraph ui-kit
    Diagram[SystemDiagram]
    Player[TracePlayer]
    HUD[InvariantHUD]
    Guards[GuardToggleBar]
    Matrix[ImpactMatrix]
    Q[QuestionCard]
  end
  subgraph apps/course
    Lesson[LessonPlayer\n steps + questions + deep link]
    Content[lessons/chXX.ts\n vi + en]
  end
  Content --> Lesson
  Lesson --> Run
  Trace --> Player --> Diagram & HUD
  Guards --> Run
```

Giữ nguyên rule hiện tại: `sim-engine` không phụ thuộc React/DOM, trace phải JSON-serializable và deterministic.

### 2.1 sim-engine — thay đổi

**a) Event có cấu trúc (backward compatible, thêm field optional)**

```ts
// core/event-log.ts
export type NodeId =
  | "client" | "network" | "api" | "idemStore" | "lock" | "ledger"
  | "bank" | "webhook" | "poller" | "outbox" | "relay" | "broker"
  | "downstream" | "risk" | "tokenizer" | "recon" | "worker-a" | "worker-b";

export interface SimEvent {
  time: number;
  type: SimEventType;
  actor?: string;            // giữ để không vỡ UI cũ
  message: string;
  payload?: Record<string, unknown>;
  // mới:
  seq?: number;              // thứ tự toàn cục, ổn định với cùng seed
  from?: NodeId;
  to?: NodeId;
  flow?: "request" | "response" | "write" | "read" | "replay" | "drop" | "crash" | "timeout";
  guard?: GuardId;           // guard nào vừa can thiệp (vd. idempotency replay)
  correlationId?: string;    // gom các event của cùng một attempt
}
```

Thêm helper `emit(sim, { from, to, flow, ... })` để scenario không phải tự gọi `log.append` dài dòng. Chuẩn hoá tên actor về `NodeId`.

**b) Định nghĩa scenario thống nhất**

```ts
// core/scenario.ts
export interface Topology {
  nodes: Array<{ id: NodeId; label: I18n; kind: "actor" | "service" | "store" | "external"; pos: [col: number, row: number]; posMobile?: [col: number, row: number]; guard?: GuardId }>;
  edges: Array<{ id: string; from: NodeId; to: NodeId; guard?: GuardId }>;
  zones?: Array<{ id: string; label: I18n; nodes: NodeId[] }>; // vd. "PCI scope", "DB transaction"
}

export interface GuardDef {
  id: GuardId;
  label: I18n;
  protects: InvariantId[];
  requires?: GuardId[];                // vd. "idemLock" cần "idemKey"
  exclusiveWith?: GuardId[];           // vd. for_update vs optimistic
  cost?: I18n;
}

export interface ScenarioDefinition<TFaults = unknown> {
  id: string;                          // "ch04-idempotency"
  topology: Topology;
  guards: GuardDef[];
  invariants: Array<{ id: InvariantId; kind: "safety" | "liveness"; label: I18n }>;
  defaultFaults: TFaults;
  presets: Record<"break" | "fix" | string, GuardId[]>;
  run(input: { seed: number; guards: ReadonlySet<GuardId>; faults: TFaults }): Promise<ScenarioTrace>;
}
```

Các `run*Scenario(config)` hiện có giữ nguyên làm adapter (test cũ không vỡ); `ScenarioDefinition.run` map `guards` → config boolean.

**c) Trace theo từng frame + invariant theo thời gian**

```ts
export interface Frame {
  seq: number;
  time: number;
  event: SimEvent;
  balances: Record<string, number>;          // snapshot nhỏ, vài account
  invariants: Record<InvariantId, { ok: boolean; message: string }>;
}

export interface ScenarioTrace {
  scenarioId: string;
  seed: number;
  guards: GuardId[];
  frames: Frame[];
  final: InvariantResult[];
  firstViolation?: { invariant: InvariantId; seq: number; node?: NodeId };
  metrics: Record<string, number | string | boolean>;
}
```

Cài đặt: `EventLog` thêm `subscribe(listener)`; `Simulator` đăng ký listener chạy các checker `safety` ở chế độ *silent* (không append `invariant.check` vào log) sau mỗi event, rồi đẩy `Frame`. `Ledger` thêm `snapshotBalances()`.

**d) Sửa/tách guard theo chương**

| Chương | Guard (sau khi tách) | Invariant được giữ | Thay đổi engine |
|---|---|---|---|
| 00 | `doubleEntry`, `singleFlight` | `moneyConserved`, `noDoubleCharge`, `ledgerBalanced` | map config sẵn có |
| 04 | `idemKey`, `idemLock` (requires `idemKey`) | `noDoubleCharge` | **tách lock khỏi idempotency** để race check-then-act xảy ra khi có key mà không có lock |
| 05 | `forUpdate` ⟂ `optimistic` | `noNegativeBalance`, `ledgerBalanced` | expose `optimistic` |
| 06 | `outbox` | `eventuallyPublished` (liveness) | thêm node `outbox`, `relay` |
| 07 | `statusPoll`, `webhookDedup` | `noDoubleCharge`, (mới) `noStuckUnknown` (liveness) | tách 2 boolean đã có thành 2 guard → **4 tổ hợp** |
| 09 | `feeNetting` | `merchantNetCorrect`, `moneyConserved` | map config |
| 10 | `velocityRule`, `amountCap` | `fraudCaught`, (mới) `falsePositiveRate ≤ x` | tách `rulesEnabled` |
| 11 | `tokenize` | `pciScopeNarrow` | topology + zone "PCI scope" |
| 12 | `idemKey`, `webhookDedup`, `outbox` | tất cả | webhook naive nên *capture lại theo ref* thay vì `charge()` mới (hiện tại hơi sai ngữ nghĩa) |

Chương 01, 02, 03, 08 không có scheduler; vẫn dùng chung `Topology` + `Frame` nhưng frame sinh từ hành động của người dùng (post journal, click transition, classify mismatch).

### 2.2 ui-kit — component mới

| Component | Vai trò | Ghi chú kỹ thuật |
|---|---|---|
| `SystemDiagram` | Sơ đồ **2D phẳng** (đã chốt §8). Vẽ node/cạnh/zone từ `Topology`; gói tin chạy theo `frame.from → to`; node có guard **fade in/out** khi bật/tắt; node bị vỡ invariant **pulse đỏ** | SVG tự vẽ + CSS/Web Animations API, không cần React Flow (layout cố định theo scenario). Event cùng `time` → nhiều gói tin chạy **song song** (thấy race bằng mắt). `prefers-reduced-motion` → bỏ animation, chỉ highlight |
| `TracePlayer` | play / pause / step / scrub / tốc độ; phím `←` `→` `Space` `R` | Một nguồn state `currentSeq`, đồng bộ Diagram + HUD + Timeline |
| `InvariantHUD` | Hàng tile chỉ số trên cùng (charges, Σ ledger, số dư client, idempotency hits…) đổi màu theo frame; mỗi invariant có nút "vỡ tại t=…" nhảy đến frame | Thay `InvariantBar` cho các chương sim; giữ `InvariantBar` cho chỗ cũ |
| `GuardToggleBar` | Chip cho từng guard, hiển thị "giữ: noDoubleCharge"; xử lý `requires`/`exclusiveWith`; bật/tắt → chạy lại ngay | Sim chạy < 5ms → re-run đồng bộ, không cần nút Run |
| `CompareView` | Hai sơ đồ cạnh nhau: *không có guard* vs *có guard*, cùng seed, cùng frame; đánh dấu **frame đầu tiên khác nhau** | Diff theo `seq` + `correlationId` |
| `ImpactMatrix` | Bảng guard × invariant: tắt từng guard (hoặc chạy 2ⁿ tổ hợp, n ≤ 3) → ô đỏ/xanh | Trả lời trực quan câu "bỏ cái này thì cái gì vỡ?" |
| `QuestionCard` | Các loại câu hỏi ở §3; feedback kèm giải thích + nút "xem trên sơ đồ" nhảy đến frame | Không chặn tiến độ cứng: cho "Bỏ qua" nhưng ghi nhận |
| `EventTimeline` (nâng cấp) | Highlight dòng ứng với `currentSeq`, click dòng → nhảy frame, lọc theo node | Giữ API cũ |

### 2.3 apps/course — Lesson player

Layout mỗi chương (giống reference): **trái** = HUD + SystemDiagram + legend + replay/pause; **dưới** = stepper "Trong bài này"; **phải** = thẻ bước (nhãn + tiêu đề + nội dung + *Ý chính* + Quay lại / Tiếp) và "Bạn sẽ học" (tick dần khi qua bước).

```ts
// apps/course/src/lessons/types.ts
type StepTag = "problem" | "scenario" | "solution" | "question" | "tradeoff" | "summary";

interface LessonStep {
  id: string;
  tag: StepTag;                     // hiển thị: VẤN ĐỀ / TÌNH HUỐNG / GIẢI PHÁP / CÂU HỎI / ĐÁNH ĐỔI / TỔNG KẾT
  title: I18n;
  body: I18n;                       // markdown ngắn
  keyIdea?: I18n;                   // "Ý chính"
  sim?: {
    scenario: string;
    guards: GuardId[];              // preset cho bước này
    faults?: unknown;
    focus?: { nodes?: NodeId[]; fromSeq?: number; toSeq?: number };
    autoplay?: boolean;
    guardsEditable?: boolean;       // cho phép người học tự bật/tắt ở bước này
  };
  question?: Question;              // §3
  learns?: string[];                // id mục "Bạn sẽ học" được tick khi hoàn thành bước
}

interface Lesson {
  slug: string;
  minutes: number;
  level: "basic" | "intermediate" | "advanced";
  learns: Array<{ id: string; text: I18n }>;
  steps: LessonStep[];
  lab: { scenario: string; faultsUi: FaultControl[] };  // sandbox cuối chương
}
```

- Route: `/:locale/chapters/:slug/:step?` (deep link từng bước, như `#/caching/8` của reference).
- Nội dung đặt trong `apps/course/src/lessons/chXX.ts` (typed, có cả `vi` và `en`) thay cho MDX stub — vì bước cần cấu trúc (guard preset, câu hỏi, frame focus). MDX có thể quay lại sau cho phần văn xuôi dài.
- Tiến độ + câu trả lời lưu `localStorage` (bọc `try/catch`), hiển thị "đã hoàn thành" trên HomePage.
- Cuối mỗi chương: bước **Lab** — `GuardToggleBar` + slider fault (số retry, webhook trùng, latency, crash point) + `ImpactMatrix`.
- Dịch toàn bộ nhãn nút/toggle hiện đang hard-code tiếng Anh trong các page.

---

## 3. Hệ thống câu hỏi "tại sao"

### 3.1 Vòng lặp sư phạm mỗi chương

1. **VẤN ĐỀ** — tình huống đời thực, sơ đồ chạy happy path.
2. **DỰ ĐOÁN** *(trước khi chạy)* — "Bạn nghĩ chuyện gì sẽ xảy ra?"
3. **Chạy bản naive** — gói tin chạy, invariant đỏ **tại một frame cụ thể**, node gây lỗi nhấp nháy.
4. **TẠI SAO** — hỏi nguyên nhân gốc, không hỏi định nghĩa.
5. **GIẢI PHÁP** — bật guard, node mới xuất hiện trên sơ đồ, chạy lại cùng seed → xanh.
6. **NẾU THÌ** — bỏ một phần của guard / thêm một fault mới → vỡ theo cách khác.
7. **ĐÁNH ĐỔI** — guard tốn gì? khi nào *không* nên dùng?
8. **TỔNG KẾT** + Lab.

### 3.2 Loại câu hỏi

```ts
type Question =
  | { kind: "predict"; prompt: I18n; options: Option[]; revealBy: "run" }          // trả lời rồi mới chạy sim; so sánh với kết quả thật
  | { kind: "why"; prompt: I18n; options: Option[] }                                // mỗi option sai có giải thích riêng
  | { kind: "whatIf"; prompt: I18n; toggle: GuardId[]; options: Option[] }          // người học tự tắt guard để kiểm chứng
  | { kind: "spotTheBug"; prompt: I18n; answer: { seq?: number; node?: NodeId } }   // click vào frame/node nơi tiền bị sai
  | { kind: "pickGuards"; prompt: I18n; mustHold: InvariantId[]; minimal: boolean } // chọn tập guard tối thiểu giữ mọi invariant
  | { kind: "order"; prompt: I18n; items: I18n[] };                                 // sắp thứ tự các bước (vd. outbox: commit → relay → publish)

interface Option { id: string; text: I18n; correct: boolean; feedback: I18n; jumpTo?: number /* seq */ }
```

Nguyên tắc viết câu hỏi:
- Hỏi **cơ chế**, không hỏi từ vựng ("Vì sao API không phân biệt được retry?" thay vì "Idempotency là gì?").
- Đáp án sai phải là **hiểu lầm thật** mà kỹ sư hay mắc (vd. "retry thì cứ thêm `if (paid) return`" — sai vì race).
- Feedback luôn có nút **"Xem trên sơ đồ"** nhảy đến frame minh hoạ.
- `predict` so sánh dự đoán với kết quả sim thật — không chỉ báo đúng/sai.

### 3.3 Ví dụ hoàn chỉnh — Chương 4 (Idempotency)

| # | Nhãn | Nội dung | Sơ đồ / guard |
|---|---|---|---|
| 1 | VẤN ĐỀ | Khách bấm **Thanh toán** một lần. Client → API → Ledger, 1 khoản trừ. | không guard, không fault |
| 2 | DỰ ĐOÁN | Sóng yếu, response bị rớt, app retry 2 lần. *Ledger sẽ ghi mấy khoản trừ?* (1 / 2 / 3 / không đoán được) | chạy sau khi trả lời; `noDoubleCharge` đỏ ở khoản trừ thứ 2, node `ledger` pulse |
| 3 | TẠI SAO | *Vì sao API không nhận ra đây là retry?* ✔ Request không mang gì để nhận diện "cùng một ý định" · ✘ DB chậm · ✘ Client bị bug · ✘ Network nhân đôi gói | focus cạnh `client → api` |
| 4 | GIẢI PHÁP | Thêm **Idempotency-Key**; API lưu key → response. | bật `idemKey` + `idemLock`; node `idemStore` xuất hiện; attempt 2–3 là gói **replay** nét đứt từ store |
| 5 | NẾU THÌ | Hai request cùng key đến **cùng một thời điểm**. Tắt `idemLock`, giữ `idemKey`. *Vì sao có key rồi vẫn trừ 2 lần?* ✔ Cả hai cùng đọc "chưa có key" trước khi ai kịp ghi (check-then-act) | 2 gói tin chạy song song, cả hai qua store rồi cùng tới ledger |
| 6 | GIẢI PHÁP | Ghi key **trước** (unique constraint / lock theo key), xử lý sau. | bật lại `idemLock` |
| 7 | ĐÁNH ĐỔI | *Lưu key bao lâu? Cùng key nhưng body khác thì trả gì?* (TTL, 422 khi payload lệch — như Stripe) | không sim; thẻ thảo luận |
| 8 | TÌM LỖI | Trace một biến thể: click vào event mà tiền bắt đầu sai. | `spotTheBug` |
| 9 | TỔNG KẾT | Ý chính + link Stripe/PayPal + **Lab**: số retry, request đồng thời, bật/tắt từng guard, `ImpactMatrix` | |

### 3.4 Câu hỏi "tại sao" chính cho từng chương (để viết nội dung)

| Ch | Thành phần trên sơ đồ | Câu hỏi "tại sao" mở chương | Câu "nếu thì" |
|---|---|---|---|
| 00 | client, api, wallet/ledger | Crash sau khi trừ client nhưng trước khi cộng merchant — **tiền đi đâu?** | Có ledger nhưng không single-flight + double-click? |
| 01 | pipeline cộng/chia tiền | Chia 100.000đ cho 3 người — đồng dư đi đâu? Vì sao `0.1 + 0.2` làm lệch sổ? | Dùng minor unit nhưng làm tròn từng phần? |
| 02 | journal, account balances | Vì sao không lưu thẳng cột `balance` rồi `UPDATE`? | Cho phép sửa journal cũ thì audit thế nào? |
| 03 | state machine như một hệ thống | Vì sao `capture` trước `authorize` phải bị chặn ở server chứ không phải UI? | Refund sau settle khác void trước capture ra sao? |
| 04 | xem §3.3 | | |
| 05 | worker-a, worker-b, row | Hai lần rút 800 từ 1000 cùng lúc — vì sao cả hai đều "thấy đủ tiền"? | Pessimistic vs optimistic: cái nào retry nhiều hơn khi tải cao? |
| 06 | api, db, outbox, relay, broker, downstream | Vì sao "commit DB rồi publish" vẫn có thể mất event? | Relay chạy 2 lần — downstream cần gì? (→ idempotent consumer) |
| 07 | api, bank, poller, webhook | Timeout nghĩa là **thất bại** hay **không biết**? Vì sao retry charge là sai? | Chỉ bật polling không dedup / chỉ dedup không polling — 4 tổ hợp |
| 08 | ledger, bank statement, recon | Nếu không đối soát, bug ch04/ch07 được phát hiện khi nào? | Tắt checker (Lab) — hệ thống "xanh" nhưng tiền vẫn sai |
| 09 | capture, fee, refund, payout | Hoàn một phần thì phí trả lại ai? Vì sao net merchant bị trừ phí 2 lần? | Refund trước settlement vs sau? |
| 10 | card tester, risk, api | Vì sao chặn theo số tiền thôi là không đủ với card testing? | Siết rule → false positive tăng bao nhiêu? |
| 11 | browser, tokenizer, api, db + zone PCI | Vì sao chỉ một field PAN đi qua server là cả hệ thống vào scope PCI? | Log request body có PAN? |
| 12 | toàn bộ | `pickGuards`: **chọn tập guard tối thiểu** để mọi invariant xanh dưới chaos | Thêm crash giữa commit và publish → cần thêm guard nào? |

---

## 4. Lộ trình

| Phase | Nội dung | Done khi | Ước lượng |
|---|---|---|---|
| **A. Engine** | Event có cấu trúc + `emit`; `ScenarioDefinition`, `GuardDef`, `Topology`; per-frame safety invariants + `firstViolation`; tách guard ch04/07/10/12; adapter giữ API cũ | `pnpm test` xanh; test mới: cùng seed → cùng `frames`; `firstViolation.seq` đúng cho ch04 break; ch04 `idemKey` không `idemLock` + concurrent → vỡ | 4–5 ngày |
| **B. Sửa toggle trang trí** | Toggle ở mọi chương thực sự đổi config (làm sớm, độc lập, ship ngay được) | Bật toggle → chạy → kết quả khác; Break/Fix chỉ là preset của toggle | 0.5 ngày |
| **C. ui-kit visual** | `SystemDiagram`, `TracePlayer`, `InvariantHUD`, `GuardToggleBar`, timeline đồng bộ | Ch04 chạy được trên sơ đồ, scrub được, guard bật/tắt node fade đúng; reduced-motion OK | 5–6 ngày |
| **D. Lesson player + câu hỏi** | `LessonPlayer`, route `/:step`, `QuestionCard` (predict/why/whatIf/spotTheBug trước), tiến độ localStorage, i18n nhãn | Ch04 đi hết 9 bước §3.3 bằng bàn phím; deep link từng bước | 4 ngày |
| **E. Pilot nội dung** | Ch04 → Ch07 (4 tổ hợp guard, kiểm tra `ImpactMatrix`) → Ch00 | 3 chương đầy đủ vi + en; thử với 3–5 người học, sửa câu hỏi khó hiểu | 4–5 ngày |
| **F. Rollout** | Ch05, 06, 09, 10, 11, 12 (sim) và 01, 02, 03, 08 (frame từ tương tác); `CompareView`; `pickGuards` cho ch12 | Mọi chương có sơ đồ + ≥ 3 câu hỏi + Lab | 8–10 ngày |
| **G. Polish** | Mobile layout (sơ đồ 2D xếp dọc theo `posMobile`, thẻ bước dưới), dark mode, a11y (sơ đồ có bảng text thay thế, `aria-live` cho invariant), bundle size | Lighthouse a11y ≥ 95; FCP không tăng > 15% | 2–3 ngày |

Thứ tự khuyến nghị: **B → A → C → D → E** (B làm ngay vì là bug người học đang gặp).

---

## 5. File dự kiến

```
packages/sim-engine/src/
  core/event-log.ts            # + from/to/flow/guard/seq/correlationId, subscribe()
  core/emit.ts                 # helper mới
  core/scenario.ts             # Topology, GuardDef, ScenarioDefinition, Frame, ScenarioTrace
  core/simulator.ts            # per-frame silent checks, firstViolation
  actors/ledger.ts             # + snapshotBalances()
  scenarios/definitions/ch00.ts … ch12.ts   # topology + guards + presets, gọi lại run* cũ
  scenarios/registry.ts        # getScenario(id)
packages/ui-kit/src/
  diagram/SystemDiagram.tsx, Packet.tsx, layout.ts
  TracePlayer.tsx, InvariantHUD.tsx, GuardToggleBar.tsx, CompareView.tsx, ImpactMatrix.tsx
  questions/QuestionCard.tsx (+ Predict, Why, WhatIf, SpotTheBug, PickGuards, Order)
  EventTimeline.tsx            # highlight + click-to-seek
apps/course/src/
  lessons/types.ts, ch00.ts … ch12.ts
  components/LessonPlayer.tsx, StepCard.tsx, Stepper.tsx, LearnsChecklist.tsx, Lab.tsx
  hooks/useTrace.ts, useProgress.ts
  App.tsx                      # route /:locale/chapters/:slug/:step?
  pages/ChapterXXPage.tsx      # thu gọn thành <LessonPlayer lesson={chXX} />
```

---

## 6. Kiểm thử

| Lớp | Kiểm gì |
|---|---|
| Engine (Vitest) | Determinism của `frames`; mỗi `GuardDef.protects` đúng: tắt guard → invariant đó vỡ với preset fault mặc định; bật đủ guard → mọi invariant xanh (property test `fast-check` với retry/duplicate ngẫu nhiên) |
| Lesson content | Test tĩnh: mọi `guards` trong step tồn tại trong scenario; `jumpTo`/`answer.seq` nằm trong trace; mỗi câu `why` có đúng 1 đáp án đúng; đủ `vi` + `en` |
| UI (Testing Library) | Toggle guard → node xuất hiện/biến mất; scrub tới `firstViolation` → HUD đỏ; phím tắt |
| E2E (Playwright) | Golden path ch04: đi 9 bước, trả lời predict, bật/tắt guard, Lab |

---

## 7. Rủi ro

| Rủi ro | Giảm thiểu |
|---|---|
| Animation che mất logic, người học chỉ "xem phim" | Mỗi bước sim đi kèm câu hỏi; `predict` trước khi chạy; nút step từng frame |
| Viết nội dung tốn hơn code | Pilot 3 chương trước, chốt template câu hỏi; bảng §3.4 là outline sẵn |
| Tách guard làm vỡ test cũ | Adapter giữ `run*Scenario(config)`; chỉ thêm, không đổi chữ ký |
| Sơ đồ rối trên mobile | Topology có `pos` riêng cho layout dọc; ẩn node phụ, cho mở rộng |
| Per-frame invariant đắt | Scenario có < 200 event và vài account → không đáng kể; chỉ check `safety` |

---

## 8. Quyết định đã chốt (2026-12-15)

1. **Toggle là guard (cơ chế), không phải invariant.** Mỗi chip guard hiển thị "giữ: invariant X". Invariant chỉ được ẩn/hiện trong Lab ("tắt checker") để dạy về khả năng quan sát.
2. **Câu hỏi không chặn tiến độ.** Mọi câu có nút "Bỏ qua" (vẫn ghi nhận vào tiến độ). Riêng `predict` bắt buộc chọn một đáp án trước khi sim chạy.
3. **Sơ đồ 2D phẳng.** Không làm isometric. `SystemDiagram` dùng SVG 2D: node là khối bo góc có icon + nhãn, cạnh là đường thẳng/gấp khúc, zone (PCI scope, DB transaction) là khung nét đứt. `Topology.pos` dùng lưới 2D (cột × hàng), kèm `posMobile` cho layout dọc.

---

## 9. Cấu trúc bài học theo bản reference (2026-12-19)

Bản hiện tại đã có stepper và một checklist thô, nhưng chưa theo cấu trúc của bản reference. Các hạng mục dưới đây là bắt buộc trước khi coi visualization là xong.

| Vấn đề | Hiện trạng | Việc phải làm |
|---|---|---|
| Directory khóa học | Home chỉ là list link; trong bài không có cây chương | Shell 3 cột: directory trái (chương + tiến độ), sân khấu giữa, thẻ bước phải |
| Sơ đồ 2D | Node chữ nhật + cạnh thẳng; ch01/02/03/08/11 không có sơ đồ | Node có loại + trạng thái, cạnh có gói tin, legend; mọi chương có topology |
| “Bạn sẽ học” | Có list ✓/○ nhưng không có tiêu đề, nằm dưới danh sách bước | Panel riêng, tick khi bước dạy mục đó hoàn thành |
| Liền mạch giữa bước | Sang bước mới không nói cái gì vừa đổi | Banner “Đã thay đổi”: node mới trên sơ đồ, HUD đổi, checklist tick |
| HUD / log cho người mới | `moneyConservedFAIL`, `system-float`, `[ledger.debit]` | Nhãn tiếng người, số dư Khách/Cửa hàng; nhật ký kỹ thuật thu gọn |
| Câu hỏi thuật ngữ | Người mới thấy Ledger, lock mà chưa được giải thích | Mỗi thành phần mới có câu “X là gì / vì sao cần X” ngay khi xuất hiện |
| Mạch kiến thức | Ch00 đã vẽ node **Sổ cái** và dạy ledger, trong khi sổ cái thuộc chương 1 | Ch00 chỉ có Khách → API → Kho số dư. Sổ cái xuất hiện lần đầu ở chương 1 (slug `02-ledger`) |

### 9.1 Mạch kiến thức

1. **Ch00** — kho số dư. Crash giữa trừ và cộng làm mất tiền. Chưa gọi tên sổ cái.
2. **Chương 1** (slug `02-ledger`) — giới thiệu sổ cái: số dư tính từ lịch sử.
3. **Chương 2** (slug `01-money`) — đơn vị tiền, chia phần dư.
4. **Ch03+** — được dùng lại “sổ cái” vì người học đã gặp ở chương 1.
5. **Ch04** — khi hiện khóa theo tên, hỏi vì sao có tên rồi vẫn cần khóa.

### 9.2 Done khi

- Mở `/vi/chapters/00-why-payments/1` thấy directory, sơ đồ không có node Sổ cái, HUD không hiện `moneyConserved` hay `system-float`.
- Sang bước giải thích / bước sau, panel “Bạn sẽ học” tick, banner nêu thay đổi.
- Chương 1 (slug `02-ledger`) là chương đầu tiên có node Sổ cái.
- Chương 1, 2, 03, 08, 11 có sơ đồ 2D và một luồng yêu cầu chạy được, kèm bảng tiền trước / hiện tại / sau.

### 9.3 Khoảng trống còn lại sau bản skeleton (cùng ngày)

Bản đầu chỉ thêm list phẳng và sơ đồ hộp. So với reference vẫn thiếu các điểm sau, và đây là việc phải làm tiếp:

| Việc | Cách làm |
|---|---|
| Directory dạng cây | Chương đang mở xổ các bước con; mỗi chương hiện tiến độ `n/m` |
| Layout bài học | Sân khấu giữa, thẻ bước phải, panel “Bạn sẽ học” tách riêng luôn nhìn thấy, timeline số ở đáy sân khấu |
| Sơ đồ 2D | Node theo loại có màu, gói tin chạy dọc cạnh, node mới có nhãn “mới”, ẩn caption kỹ thuật kiểu `Chapter 0: Naive transfer` |
| Mạch chương 1 | Bước 1 giữ kho số dư, ẩn sổ cái. Bước “Sổ cái là gì?” mới thêm node |
| Câu hỏi thuật ngữ | Khi thành phần mới xuất hiện: khóa hàng (ch05), outbox (ch06), timeout/unknown (ch07), tên lần trả (ch04) |
| Luồng yêu cầu | Chương không có simulator vẫn có trace kịch bản: gói tin chạy, số dư trên node, bảng tiền trước / sau |
| Tiền trước và sau | Mỗi lần chạy hiện bảng nguồn tiền: trước yêu cầu, hiện tại, sau yêu cầu |
