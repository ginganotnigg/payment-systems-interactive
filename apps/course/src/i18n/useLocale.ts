import { useParams } from "react-router-dom";
import type { Locale } from "./chapters.js";

export function useLocale(): { locale: Locale; base: string } {
  const { locale } = useParams();
  const l: Locale = locale === "vi" ? "vi" : "en";
  return { locale: l, base: `/${l}` };
}