import { Navigate, Outlet, useParams } from "react-router-dom";

export function LocaleGate() {
  const { locale } = useParams();
  if (locale !== "en" && locale !== "vi") {
    return <Navigate to="/en" replace />;
  }
  return <Outlet />;
}