import { Lock } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { adminRequest, setAdminSession } from "../lib/api";

export default function LoginPage() {
  const [email, setEmail] = useState("admin@greet.com");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await adminRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      if (data.user?.role !== "admin") {
        throw new Error("This account does not have admin privileges.");
      }
      setAdminSession(data.token, data.user);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F8F7] p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#D5E3E0] bg-white p-8 shadow-sm">
        <div className="flex items-center gap-2">
          <img src="/logo.png" alt="wishSite logo" className="h-8 w-8 rounded-lg object-contain" />
          <span className="text-2xl font-bold tracking-tight text-[#064E4B]">
            wishSite<span className="text-[#D98A16]">.</span>
          </span>
          <span className="rounded-full bg-[#EAF4F1] px-2.5 py-0.5 font-mono text-[11px] text-[#064E4B]">
            Admin
          </span>
        </div>

        <h1 className="mt-5 font-serif text-3xl italic text-[#064E4B]">
          Studio control center.
        </h1>
        <p className="mt-1 text-xs text-[#4E6765]">
          Sign in to manage templates, gift pages, orders, and featured love notes.
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#0B2524]">Admin email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-3.5 py-2.5 text-sm focus:border-[#064E4B] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#0B2524]">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-3.5 py-2.5 text-sm focus:border-[#064E4B] focus:outline-none"
            />
          </div>

          {error && <p className="text-xs text-rose-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#064E4B] py-3 text-sm font-medium text-white transition hover:bg-[#08635F] disabled:opacity-60"
          >
            <Lock className="h-4 w-4 text-[#FBBF24]" />
            <span>{loading ? "Signing in..." : "Sign in to Admin"}</span>
          </button>
        </form>

        <div className="mt-5 rounded-2xl bg-[#EAF4F1] p-3 font-mono text-[11px] text-[#064E4B]">
          Seeded dev admin: admin@greet.com / admin123
        </div>
      </div>
    </div>
  );
}
