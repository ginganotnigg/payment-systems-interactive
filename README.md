# Payment Systems, Interactive

Interactive course: **design payment systems that stay correct under retries, crashes, and bank timeouts**.

> *Money is not created or destroyed.* Every lesson includes an on-screen **invariant checker**.

## Quick start

```bash
pnpm install
pnpm test
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173) — chapters **0–12** in English (`/en`) and Vietnamese UI (`/vi`).

1. Leave **Idempotency OFF**, click **Run scenario** → watch `noDoubleCharge` fail.
2. Turn **Idempotency ON**, run again with the **same seed** → invariants pass.

## Monorepo

| Package | Purpose |
|---------|---------|
| `@payment/sim-engine` | Discrete-event simulator, scenarios, invariants |
| `@payment/ui-kit` | Timeline, invariant bar, simulation controls |
| `@payment/course` | Vite + React course site |

See [docs/IMPLEMENTATION_PLAN.md](./docs/IMPLEMENTATION_PLAN.md) for the full roadmap.

## License

MIT