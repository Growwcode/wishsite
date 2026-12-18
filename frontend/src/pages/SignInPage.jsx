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
      <div className="rounded-3xl border border-[#E7DFD5] bg-white p-8 shadow-sm">
        <span className="font-mono text-xs uppercase tracking-wider text-[#E14B65]">
          Account
        </span>
        <h1 className="mt-2 font-serif text-3xl italic text-[#1C1917]">
          {mode === "login" ? "Sign in." : "Sign up."}
        </h1>
        <p className="mt-1 text-xs text-[#6B625B]">
          {mode === "login"
            ? "Sign in with your username and password."
            : "Create an account to publish and keep your gifts forever."}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#443D38]">Username</label>
            <input
              type="text"
              required
              minLength={3}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#DFD5C9] bg-[#FBF8F3] px-3.5 py-2.5 text-sm"
            />
          </div>

          {mode === "register" && (
            <div>
              <label className="block text-xs font-medium text-[#443D38]">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#DFD5C9] bg-[#FBF8F3] px-3.5 py-2.5 text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#443D38]">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#DFD5C9] bg-[#FBF8F3] px-3.5 py-2.5 text-sm"
            />
          </div>

          {mode === "register" && (
            <div>
              <label className="block text-xs font-medium text-[#443D38]">
                Confirm password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#DFD5C9] bg-[#FBF8F3] px-3.5 py-2.5 text-sm"
              />
            </div>
          )}

          {error && <p className="text-xs text-rose-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#1C1917] py-3 text-sm font-medium text-white transition hover:bg-[#332E2A] disabled:opacity-60"
          >
            {loading ? "Please wait..." : mode === "login" ? "Sign in" : "Sign up"}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-[#6B625B]">
          {mode === "login" ? (
            <>
              New here?{" "}
              <button
                type="button"
                onClick={() => {
                  setError("");
                  setMode("register");
                }}
                className="font-semibold text-[#1C1917] underline"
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
                className="font-semibold text-[#1C1917] underline"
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
