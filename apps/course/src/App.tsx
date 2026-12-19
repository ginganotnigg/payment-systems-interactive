import { Navigate, Route, Routes } from "react-router-dom";
import { CourseShell } from "./components/CourseShell";
import { LocaleGate } from "./components/LocaleGate";
import { LessonPlayer } from "./components/LessonPlayer";
import { HomePage } from "./pages/HomePage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/en" replace />} />
      <Route path="/:locale" element={<LocaleGate />}>
        <Route element={<CourseShell />}>
          <Route index element={<HomePage />} />
          <Route path="chapters/:slug" element={<LessonPlayer />} />
          <Route path="chapters/:slug/:step" element={<LessonPlayer />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/en" replace />} />
    </Routes>
  );
}
