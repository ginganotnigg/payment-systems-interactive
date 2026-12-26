import { NavLink, useParams } from "react-router-dom";
import { listChapters } from "../i18n/chapters.js";
import { useLocale } from "../i18n/useLocale.js";
import { useProgress } from "../hooks/useProgress.js";
import { getLesson } from "../lessons/catalog.js";

export function CourseDirectory({
  open = true,
  onNavigate,
}: {
  open?: boolean;
  onNavigate?: () => void;
}) {
  const { locale, base } = useLocale();
  const { slug, step } = useParams();
  const chapters = listChapters(locale);
  const { state } = useProgress();
  const currentStep = Math.max(1, Number(step ?? "1"));
  const totalSteps = chapters.reduce((sum, chapter) => sum + (getLesson(chapter.slug)?.steps.length ?? 0), 0);

  return (
    <nav
      className={open ? "course-dir open" : "course-dir"}
      aria-label={locale === "vi" ? "Khóa học" : "Course"}
    >
      <p className="course-dir-title">{locale === "vi" ? "Khóa học" : "Course"}</p>
      <p className="course-dir-count">
        {chapters.length} {locale === "vi" ? "chương" : "chapters"} · {totalSteps}{" "}
        {locale === "vi" ? "bước" : "steps"}
      </p>
      <ul>
        {chapters.map((chapter) => {
          const lesson = getLesson(chapter.slug);
          const steps = lesson?.steps ?? [];
          const done = Boolean(state.completed[chapter.slug]);
          const active = slug === chapter.slug;
          const progress = done ? steps.length : active ? Math.min(currentStep, steps.length) : 0;
          return (
            <li key={chapter.slug} className={active ? "open" : ""}>
              <NavLink
                to={`${base}/chapters/${chapter.slug}/1`}
                className={active ? "active" : ""}
                onClick={onNavigate}
              >
                <span className="course-dir-row">
                  <span>
                    {chapter.navLabel} · {chapter.title}
                  </span>
                  <small>
                    {progress}/{steps.length}
                  </small>
                </span>
              </NavLink>
              {active && steps.length > 0 && (
                <ol className="course-dir-steps">
                  {steps.map((item, index) => (
                    <li key={item.id}>
                      <NavLink
                        to={`${base}/chapters/${chapter.slug}/${index + 1}`}
                        className={index + 1 === currentStep ? "active" : ""}
                        onClick={onNavigate}
                      >
                        <span className="course-dir-step">
                          <span aria-hidden="true">{index + 1 < currentStep || done ? "▣" : "▢"}</span>
                          {item.title[locale]}
                        </span>
                      </NavLink>
                    </li>
                  ))}
                </ol>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
