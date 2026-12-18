import {
  Gift,
  Heart,
  LayoutDashboard,
  Layers,
  LogOut,
  Receipt,
} from "lucide-react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { getAdminUser, setAdminSession } from "../lib/api";

const NAV_ITEMS = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/templates", label: "Templates", icon: Layers },
  { to: "/gifts", label: "Gift Pages", icon: Gift },
  { to: "/orders", label: "Orders", icon: Receipt },
  { to: "/love-notes", label: "Love Notes", icon: Heart },
];

export default function AdminLayout() {
  const user = getAdminUser();
  const navigate = useNavigate();

  const handleLogout = () => {
    setAdminSession("", null);
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-[#F4F8F7] text-[#0B2524]">
      <aside className="flex w-64 shrink-0 flex-col justify-between border-r border-[#D5E3E0] bg-white p-5">
        <div>
          <Link to="/" className="flex items-center gap-2 px-2">
            <img src="/logo.png" alt="wishSite logo" className="h-8 w-8 rounded-lg object-contain" />
            <span className="text-2xl font-bold tracking-tight text-[#064E4B]">
              wishSite<span className="text-[#D98A16]">.</span>
            </span>
            <span className="rounded-full bg-[#EAF4F1] px-2 py-0.5 font-mono text-[10px] text-[#064E4B]">
              Admin
            </span>
          </Link>

          <nav className="mt-8 space-y-1.5">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#064E4B] text-white"
                      : "text-[#4E6765] hover:bg-[#EAF4F1] hover:text-[#064E4B]"
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="border-t border-[#E2ECEA] pt-4">
          <div className="px-2 text-xs">
            <p className="font-semibold text-[#0B2524]">{user?.name || "Admin"}</p>
            <p className="truncate font-mono text-[11px] text-[#4E6765]">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-[#4E6765] transition hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-8">
        <Outlet />
      </main>
    </div>
  );
}
