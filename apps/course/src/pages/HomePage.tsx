import { Link } from "react-router-dom";
import { homeCopy, listChapters } from "../i18n/chapters.js";
import { useLocale } from "../i18n/useLocale.js";

export function HomePage() {
  const { locale, base } = useLocale();
  const copy = homeCopy(locale);
  const chapters = listChapters(locale);

  return (
    <div className="layout">
      <nav className="site-nav">
        <span>Payment Systems, Interactive</span>
        <Link to={base === "/en" ? "/vi" : "/en"} style={{ marginLeft: "auto" }}>
          {copy.langSwitch}
        </Link>
      </nav>
      <h1>{copy.title}</h1>
      <p className="lead">{copy.lead}</p>
      <h2>{copy.heading}</h2>
      <ul>
        {chapters.map((c) => (
          <li key={c.slug}>
            <Link to={`${base}/chapters/${c.slug}`}>
              {c.navLabel} — {c.title}
            </Link>
          </li>
        ))}
      </ul>
      <p style={{ fontSize: "0.875rem", color: "var(--psi-muted)" }}>{copy.footnote}</p>
    </div>
  );
}