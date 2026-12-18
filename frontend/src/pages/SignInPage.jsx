import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { apiRequest, setAuthSession } from "../lib/api";

export default function SignInPage() {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/my-gifts";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (mode === "register" && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const payload =
        mode === "login"
          ? { username, password }
          : { username, email, password, confirmPassword };

      const data = await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setAuthSession(data.token, data.user);
      navigate(redirectTo);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-3xl border border-[#D5E3E0] bg-white p-8 shadow-sm">
        <span className="font-mono text-xs uppercase tracking-wider text-[#D98A16]">
          Account
        </span>
        <h1 className="mt-2 font-serif text-3xl italic text-[#064E4B]">
          {mode === "login" ? "Sign in." : "Sign up."}
        </h1>
        <p className="mt-1 text-xs text-[#4E6765]">
          {mode === "login"
            ? "Sign in with your username and password."
            : "Create an account to publish and keep your gifts forever."}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#0B2524]">Username</label>
            <input
              type="text"
              required
              minLength={3}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-3.5 py-2.5 text-sm focus:border-[#064E4B] focus:outline-none"
            />
          </div>

          {mode === "register" && (
            <div>
              <label className="block text-xs font-medium text-[#0B2524]">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-3.5 py-2.5 text-sm focus:border-[#064E4B] focus:outline-none"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#0B2524]">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-3.5 py-2.5 text-sm focus:border-[#064E4B] focus:outline-none"
            />
          </div>

          {mode === "register" && (
            <div>
              <label className="block text-xs font-medium text-[#0B2524]">
                Confirm password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-3.5 py-2.5 text-sm focus:border-[#064E4B] focus:outline-none"
              />
            </div>
          )}

          {error && <p className="text-xs text-rose-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#064E4B] py-3 text-sm font-medium text-white transition hover:bg-[#08635F] disabled:opacity-60"
          >
            {loading ? "Please wait..." : mode === "login" ? "Sign in" : "Sign up"}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-[#4E6765]">
          {mode === "login" ? (
            <>
              New here?{" "}
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setMode("register");
                }}
                className="font-semibold text-[#064E4B] underline"
              >
                Sign up
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setMode("login");
                }}
                className="font-semibold text-[#064E4B] underline"
              >
                Sign in
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
