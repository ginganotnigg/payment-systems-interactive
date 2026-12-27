# Payment Systems, Interactive

A beginner course on payment systems. Each lesson shows one payment, the balances before and after, and the moment money goes missing, gets charged twice, or drifts.

The course uses fictional names only: **PayX** for the payment app and **Acme Bank** for the bank.

Lessons run in the browser. Simulations are deterministic: the same scenario and the same guards produce the same trace.

## Quick start

```bash
pnpm install
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173). `/` redirects to English. Vietnamese is at `/vi`.

```bash
pnpm test
pnpm typecheck
pnpm build
```

End-to-end checks use Playwright:

```bash
pnpm --filter @payment/course exec playwright install chromium
pnpm test:e2e
```

Requires Node 18+ and pnpm 9.

## How a lesson works

Each chapter is a sequence of steps at `/:locale/chapters/:slug/:step`.

1. Watch the system diagram. Packets move between the client, the app server, the database, and the bank.
2. Read the balances on the money board: before, now, and after.
3. Check the invariant tiles. A red tile means a rule such as “money is conserved” or “no double charge” failed.
4. Answer the question on the right. A **predict** question waits for an answer before the scene plays.
5. On lab steps, turn guards on and off and replay the same request.

The **You will learn** list ticks from top to bottom as each idea is taught. Progress is stored in `localStorage` under `psi-progress-v1`.

## Chapters

Display order is the teaching order. Chapter 1 uses slug `02-ledger`; chapter 2 uses slug `01-money`.

| Chapter | Slug | Topic |
|---------|------|--------|
| 0 | `00-why-payments` | A payment can vanish if the second write never happens |
| 1 | `02-ledger` | The ledger keeps a history; the balance is counted from it |
| 2 | `01-money` | Money is counted in whole minor units |
| 3 | `03-lifecycle` | Holding money is different from taking it |
| 4 | `04-idempotency` | A retry after a lost response must not charge again |
| 5 | `05-concurrency` | Two requests can spend the same old balance |
| 6 | `06-outbox` | Saving a payment and telling the next system must survive a crash |
| 7 | `07-bank-psp` | Silence from the bank is not a decline |
| 8 | `08-reconciliation` | The shop books and the bank statement must be compared |
| 9 | `09-settlement` | Fees and refunds change what the shop keeps |
| 10 | `10-fraud` | Many small charges can still be an attack |
| 11 | `11-compliance` | Card numbers stay off the app server |
| 12 | `12-chaos` | Retries and bank messages can arrive together |

Chapters 1, 2, 3, 8, and 11 also include a hands-on lab on the last step: a journal, a money-counting demo, a payment state machine, a reconciliation match, and a card-data scope check.

## Monorepo

| Package | Purpose |
|---------|---------|
| `@payment/sim-engine` | Discrete-event simulator, scenarios, guards, and invariants |
| `@payment/ui-kit` | System diagram, money board, invariant tiles, questions, and labs |
| `@payment/course` | Vite + React course site |

Lesson copy lives in `apps/course/src/lessons/catalog.ts`. Chapter titles and home-page text live in `apps/course/src/i18n/chapters.ts`.

`sim-engine` has no React or DOM dependency. The course app runs scenarios in the browser.

## Deploy

The site is a static SPA.

- Vercel: `vercel.json` builds `@payment/course` and serves `apps/course/dist`.
- Cloudflare: `wrangler.json` publishes the same `dist` folder as a single-page app.

## Docs

- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — package roles
- [docs/IMPLEMENTATION_PLAN.md](./docs/IMPLEMENTATION_PLAN.md) — original build plan
- [docs/SYSTEM_VISUALIZATION_PLAN.md](./docs/SYSTEM_VISUALIZATION_PLAN.md) — diagram, guards, and question design
- [packages/sim-engine/scenarios/README.md](./packages/sim-engine/scenarios/README.md) — scenario index
