import { homeCopy } from "../i18n/chapters.js";
import { useLocale } from "../i18n/useLocale.js";

export function HomePage() {
  const { locale } = useLocale();
  const copy = homeCopy(locale);

  return (
    <div className="layout">
      <h1>{copy.title}</h1>
      <p className="lead">{copy.lead}</p>
      <p>{locale === "vi" ? "Chọn một chương ở danh sách bên trái." : "Pick a chapter from the list on the left."}</p>
      <p style={{ fontSize: "0.875rem", color: "var(--psi-muted)" }}>{copy.footnote}</p>
    </div>
  );
}
