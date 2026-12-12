import { Link } from "react-router-dom";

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
      <h2>Chapters (MVP)</h2>
      <ul>
        <li>
          <Link to="/en/chapters/04-idempotency">Chapter 4 — Idempotency ⭐</Link>
        </li>
        <li>
          <span style={{ color: "var(--psi-muted)" }}>Chapter 0, 2, 7 — coming in P1</span>
        </li>
      </ul>
    </div>
  );
}