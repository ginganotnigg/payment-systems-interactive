import { Navigate, Route, Routes } from "react-router-dom";
import { LocaleGate } from "./components/LocaleGate";
import { HomePage } from "./pages/HomePage";
import { Chapter00Page } from "./pages/Chapter00Page";
import { Chapter01Page } from "./pages/Chapter01Page";
import { Chapter02Page } from "./pages/Chapter02Page";
import { Chapter03Page } from "./pages/Chapter03Page";
import { Chapter04Page } from "./pages/Chapter04Page";
import { Chapter05Page } from "./pages/Chapter05Page";
import { Chapter06Page } from "./pages/Chapter06Page";
import { Chapter07Page } from "./pages/Chapter07Page";
import { Chapter08Page } from "./pages/Chapter08Page";
import { Chapter09Page } from "./pages/Chapter09Page";
import { Chapter10Page } from "./pages/Chapter10Page";
import { Chapter11Page } from "./pages/Chapter11Page";
import { Chapter12Page } from "./pages/Chapter12Page";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/en" replace />} />
      <Route path="/:locale" element={<LocaleGate />}>
        <Route index element={<HomePage />} />
        <Route path="chapters/00-why-payments" element={<Chapter00Page />} />
        <Route path="chapters/01-money" element={<Chapter01Page />} />
        <Route path="chapters/02-ledger" element={<Chapter02Page />} />
        <Route path="chapters/03-lifecycle" element={<Chapter03Page />} />
        <Route path="chapters/04-idempotency" element={<Chapter04Page />} />
        <Route path="chapters/05-concurrency" element={<Chapter05Page />} />
        <Route path="chapters/06-outbox" element={<Chapter06Page />} />
        <Route path="chapters/07-bank-psp" element={<Chapter07Page />} />
        <Route path="chapters/08-reconciliation" element={<Chapter08Page />} />
        <Route path="chapters/09-settlement" element={<Chapter09Page />} />
        <Route path="chapters/10-fraud" element={<Chapter10Page />} />
        <Route path="chapters/11-compliance" element={<Chapter11Page />} />
        <Route path="chapters/12-chaos" element={<Chapter12Page />} />
      </Route>
      <Route path="*" element={<Navigate to="/en" replace />} />
    </Routes>
  );
}