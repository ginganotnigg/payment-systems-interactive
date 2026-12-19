import { useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { homeCopy } from "../i18n/chapters.js";
import { useLocale } from "../i18n/useLocale.js";
import { CourseDirectory } from "./CourseDirectory.js";

export function CourseShell() {
  const { locale, base } = useLocale();
  const copy = homeCopy(locale);
  const [dirOpen, setDirOpen] = useState(false);
  return (
    <div className="app-shell">
      <header className="app-top">
        <Link to={base}>Payment Systems, Interactive</Link>
        <div className="app-top-actions">
          <button type="button" className="course-dir-toggle" onClick={() => setDirOpen((open) => !open)}>
            {locale === "vi" ? "Khóa học" : "Course"}
          </button>
          <Link to={base === "/en" ? "/vi" : "/en"}>{copy.langSwitch}</Link>
        </div>
      </header>
      <div className="app-body">
        <CourseDirectory open={dirOpen} onNavigate={() => setDirOpen(false)} />
        <div className="app-main">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
