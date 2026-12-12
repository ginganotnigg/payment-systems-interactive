import { Navigate, Route, Routes } from "react-router-dom";
import { HomePage } from "./pages/HomePage";
import { Chapter04Page } from "./pages/Chapter04Page";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/en" replace />} />
      <Route path="/en" element={<HomePage />} />
      <Route path="/en/chapters/04-idempotency" element={<Chapter04Page />} />
    </Routes>
  );
}