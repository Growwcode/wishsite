import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AdminLayout from "./components/AdminLayout";
import { getAdminToken, getAdminUser } from "./lib/api";
import GiftsManagerPage from "./pages/GiftsManagerPage";
import LoginPage from "./pages/LoginPage";
import LoveNotesManagerPage from "./pages/LoveNotesManagerPage";
import OrdersPage from "./pages/OrdersPage";
import OverviewPage from "./pages/OverviewPage";
import TemplatesManagerPage from "./pages/TemplatesManagerPage";

function RequireAdmin({ children }) {
  const token = getAdminToken();
  const user = getAdminUser();
  if (!token || user?.role !== "admin") {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <RequireAdmin>
              <AdminLayout />
            </RequireAdmin>
          }
        >
          <Route index element={<OverviewPage />} />
          <Route path="templates" element={<TemplatesManagerPage />} />
          <Route path="gifts" element={<GiftsManagerPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="love-notes" element={<LoveNotesManagerPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
