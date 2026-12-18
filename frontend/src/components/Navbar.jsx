import { ArrowUpRight, Menu, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getStoredUser, setAuthSession } from "../lib/api";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState(() => getStoredUser());
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const syncAuth = () => setUser(getStoredUser());
    window.addEventListener("greet-auth-changed", syncAuth);
    return () => window.removeEventListener("greet-auth-changed", syncAuth);
  }, []);

  const handleLogout = () => {
    setAuthSession("", null);
    setMobileOpen(false);
    navigate("/");
  };

  const navLinks = [
    { label: "Home", to: "/" },
    { label: "Templates", to: "/templates" },
    { label: "How it works", to: "/#how" },
    { label: "Love notes", to: "/#love-notes" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E7DFD5]/80 bg-[#FBF8F3]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link to="/" className="flex items-center gap-1 text-2xl font-bold tracking-tight text-[#1C1917]">
          <span>Greet</span>
          <span className="text-[#E14B65]">.</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {navLinks.map((item) => {
            const active = location.pathname === item.to;
            return (
              <a
                key={item.label}
                href={item.to}
                className={`text-sm font-medium transition-colors ${
                  active ? "text-[#1C1917]" : "text-[#6B625B] hover:text-[#1C1917]"
                }`}
              >
                {item.label}
              </a>
            );
          })}
          {user && (
            <Link
              to="/my-gifts"
              className="text-sm font-medium text-[#6B625B] transition-colors hover:text-[#1C1917]"
            >
              My gifts
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-[#DFD5C9] px-4 py-2 text-sm font-medium text-[#1C1917] transition hover:bg-[#F3ECE2]"
            >
              Sign out
            </button>
          ) : (
            <Link
              to="/sign-in"
              className="rounded-full border border-[#DFD5C9] px-4 py-2 text-sm font-medium text-[#1C1917] transition hover:bg-[#F3ECE2]"
            >
              Sign in
            </Link>
          )}
          <Link
            to="/templates"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1917] px-4 py-2 text-sm font-medium text-[#FBF8F3] shadow-sm transition hover:bg-[#332E2A]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FF8FA3]" />
            <span>Start gifting</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-full border border-[#E7DFD5] p-2 text-[#1C1917] md:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#E7DFD5] bg-[#FBF8F3] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#F3ECE2]"
              >
                {item.label}
              </a>
            ))}
            {user && (
              <Link
                to="/my-gifts"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-[#1C1917] hover:bg-[#F3ECE2]"
              >
                My gifts
              </Link>
            )}
            <div className="mt-2 flex items-center gap-2">
              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex-1 rounded-full border border-[#DFD5C9] px-4 py-2 text-sm font-medium"
                >
                  Sign out
                </button>
              ) : (
                <Link
                  to="/sign-in"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-full border border-[#DFD5C9] px-4 py-2 text-center text-sm font-medium"
                >
                  Sign in
                </Link>
              )}
              <Link
                to="/templates"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-full bg-[#1C1917] px-4 py-2 text-center text-sm font-medium text-white"
              >
                Start gifting
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
