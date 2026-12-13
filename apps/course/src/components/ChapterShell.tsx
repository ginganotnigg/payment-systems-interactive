import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import { getChapterCopy, homeCopy } from "../i18n/chapters.js";
import { useLocale } from "../i18n/useLocale.js";

export function ChapterShell({ slug, children }: { slug: string; children: ReactNode }) {
  const { locale, base } = useLocale();
  const copy = getChapterCopy(slug, locale);
  const home = homeCopy(locale);

  return (
    <div className="layout">
      <nav className="site-nav">
        <Link to={base}>{locale === "vi" ? "Trang chủ" : "Home"}</Link>
        <Link to={base === "/en" ? "/vi" : "/en"} style={{ marginLeft: "auto" }}>
          {home.langSwitch}
        </Link>
        <span>{copy.navLabel}</span>
      </nav>
      <h1>{copy.title}</h1>
      <p className="lead">{copy.lead}</p>
      {children}
    </div>
  );
}