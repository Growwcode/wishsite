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
    <header className="sticky top-0 z-40 border-b border-[#D5E3E0]/85 bg-[#F7FAF9]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[#064E4B]">
          <img
            src="/logo.png"
            alt="wishSite logo"
            className="h-9 w-9 rounded-xl object-contain shadow-2xs"
          />
          <span>
            wishSite<span className="text-[#D98A16]">.</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {navLinks.map((item) => {
            const active = location.pathname === item.to;
            return (
              <a
                key={item.label}
                href={item.to}
                className={`text-sm font-medium transition-colors ${
                  active ? "text-[#064E4B]" : "text-[#4E6765] hover:text-[#064E4B]"
                }`}
              >
                {item.label}
              </a>
            );
          })}
          {user && (
            <Link
              to="/my-gifts"
              className="text-sm font-medium text-[#4E6765] transition-colors hover:text-[#064E4B]"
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
              className="rounded-full border border-[#C6DBD6] bg-white px-4 py-2 text-sm font-medium text-[#064E4B] transition hover:bg-[#EAF4F1]"
            >
              Sign out
            </button>
          ) : (
            <Link
              to="/sign-in"
              className="rounded-full border border-[#C6DBD6] bg-white px-4 py-2 text-sm font-medium text-[#064E4B] transition hover:bg-[#EAF4F1]"
            >
              Sign in
            </Link>
          )}
          <Link
            to="/templates"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#064E4B] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-[#08635F]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FBBF24]" />
            <span>Start gifting</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#FDE68A]" />
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-full border border-[#D5E3E0] p-2 text-[#064E4B] md:hidden"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#D5E3E0] bg-[#F7FAF9] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.to}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-[#0B2524] hover:bg-[#EAF4F1]"
              >
                {item.label}
              </a>
            ))}
            {user && (
              <Link
                to="/my-gifts"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-[#0B2524] hover:bg-[#EAF4F1]"
              >
                My gifts
              </Link>
            )}
            <div className="mt-2 flex items-center gap-2">
              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex-1 rounded-full border border-[#C6DBD6] bg-white px-4 py-2 text-sm font-medium text-[#064E4B]"
                >
                  Sign out
                </button>
              ) : (
                <Link
                  to="/sign-in"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-full border border-[#C6DBD6] bg-white px-4 py-2 text-center text-sm font-medium text-[#064E4B]"
                >
                  Sign in
                </Link>
              )}
              <Link
                to="/templates"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-full bg-[#064E4B] px-4 py-2 text-center text-sm font-medium text-white"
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
