import { Link } from "react-router-dom";

const CHAPTERS = [
  { path: "/en/chapters/00-why-payments", title: "Chapter 0 — Why payments are hard" },
  { path: "/en/chapters/02-ledger", title: "Chapter 2 — Double-entry ledger" },
  { path: "/en/chapters/04-idempotency", title: "Chapter 4 — Idempotency ⭐" },
  { path: "/en/chapters/07-bank-psp", title: "Chapter 7 — Bank / PSP ⭐" },
];

export function HomePage() {
  return (
    <div className="layout">
      <nav className="site-nav">
        <span>Payment Systems, Interactive</span>
      </nav>
      <h1>Learn payments by breaking them</h1>
      <p className="lead">
        Money is not created or destroyed. Every lesson keeps a live invariant checker on screen.
      </p>
      <h2>MVP chapters</h2>
      <ul>
        {CHAPTERS.map((c) => (
          <li key={c.path}>
            <Link to={c.path}>{c.title}</Link>
          </li>
        ))}
      </ul>
      <p style={{ fontSize: "0.875rem", color: "var(--psi-muted)" }}>
        Next in plan: Ch 1, 3, 5, 6, 8 → see docs/IMPLEMENTATION_PLAN.md
      </p>
    </div>
  );
}