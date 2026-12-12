import { Navigate, Route, Routes } from "react-router-dom";
import { HomePage } from "./pages/HomePage";
import { Chapter00Page } from "./pages/Chapter00Page";
import { Chapter02Page } from "./pages/Chapter02Page";
import { Chapter04Page } from "./pages/Chapter04Page";
import { Chapter07Page } from "./pages/Chapter07Page";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/en" replace />} />
      <Route path="/en" element={<HomePage />} />
      <Route path="/en/chapters/00-why-payments" element={<Chapter00Page />} />
      <Route path="/en/chapters/02-ledger" element={<Chapter02Page />} />
      <Route path="/en/chapters/04-idempotency" element={<Chapter04Page />} />
      <Route path="/en/chapters/07-bank-psp" element={<Chapter07Page />} />
    </Routes>
  );
}