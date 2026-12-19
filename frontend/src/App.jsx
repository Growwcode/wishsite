import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import FaqPage from "./pages/FaqPage";
import GiftViewerPage from "./pages/GiftViewerPage";
import HomePage from "./pages/HomePage";
import MyGiftsPage from "./pages/MyGiftsPage";
import PreviewPage from "./pages/PreviewPage";
import SignInPage from "./pages/SignInPage";
import StudioPage from "./pages/StudioPage";
import TemplatesPage from "./pages/TemplatesPage";

function AppLayout() {
  const { pathname } = useLocation();
  const isStandaloneSite =
    pathname.startsWith("/for/") || pathname.startsWith("/preview/");

  return (
    <div className="flex min-h-screen flex-col bg-[#F7FAF9] text-[#0B2524]">
      {!isStandaloneSite && <Navbar />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/templates" element={<TemplatesPage />} />
          <Route path="/templates/for/:occasion" element={<TemplatesPage />} />
          <Route path="/preview/:slug" element={<PreviewPage />} />
          <Route path="/studio/:slug" element={<StudioPage />} />
          <Route path="/studio/edit/:giftId" element={<StudioPage />} />
          <Route path="/for/:slug" element={<GiftViewerPage />} />
          <Route path="/sign-in" element={<SignInPage />} />
          <Route path="/my-gifts" element={<MyGiftsPage />} />
          <Route path="/faq" element={<FaqPage />} />
        </Routes>
      </main>
      {!isStandaloneSite && <Footer />}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;
