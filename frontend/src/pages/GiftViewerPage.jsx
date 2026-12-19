import { Clock, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import GiftExperience from "../components/GiftExperience";
import { apiRequest } from "../lib/api";

export default function GiftViewerPage() {
  const { slug } = useParams();
  const [state, setState] = useState({ loading: true });
  const [passcode, setPasscode] = useState("");
  const [unlockError, setUnlockError] = useState("");
  const [timeLeft, setTimeLeft] = useState({ days: 0, hrs: 0, min: 0, sec: 0 });

  useEffect(() => {
    setState({ loading: true });
    apiRequest(`/gifts/for/${slug}`)
      .then((data) => {
        setState({ loading: false, ...data });
      })
      .catch((err) => {
        setState({ loading: false, error: err.message });
      });
  }, [slug]);

  useEffect(() => {
    if (!state.lockedBySchedule || !state.unlockAt) return;
    const updateTimer = () => {
      const diff = Math.max(0, new Date(state.unlockAt).getTime() - Date.now());
      const days = Math.floor(diff / 86400000);
      const hrs = Math.floor((diff % 86400000) / 3600000);
      const min = Math.floor((diff % 3600000) / 60000);
      const sec = Math.floor((diff % 60000) / 1000);
      setTimeLeft({ days, hrs, min, sec });
    };
    updateTimer();
    const t = setInterval(updateTimer, 1000);
    return () => clearInterval(t);
  }, [state.lockedBySchedule, state.unlockAt]);

  const handleUnlock = async (e) => {
    e.preventDefault();
    setUnlockError("");
    try {
      const data = await apiRequest(`/gifts/for/${slug}/unlock`, {
        method: "POST",
        body: JSON.stringify({ passcode }),
      });
      setState({ loading: false, gift: data.gift });
    } catch (err) {
      setUnlockError(err.message);
    }
  };

  const handleSubmitReaction = async (reaction) => {
    await apiRequest(`/gifts/for/${slug}/react`, {
      method: "POST",
      body: JSON.stringify(reaction),
    });
  };

  if (state.loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1220] p-4">
        <div className="h-[580px] w-full max-w-md animate-pulse rounded-[2rem] bg-white/10" />
      </div>
    );
  }

  if (state.error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7FAF9] px-4 text-center">
        <h1 className="text-2xl font-semibold">Gift not found</h1>
        <p className="mt-2 text-sm text-[#4E6765]">{state.error}</p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-full bg-[#064E4B] px-6 py-2.5 text-sm text-white"
        >
          Back home
        </Link>
      </div>
    );
  }

  if (state.lockedBySchedule) {
    return (
      <div
        className="flex min-h-screen items-center justify-center p-4"
        style={{ backgroundColor: state.themeColor || "#FFF3D6" }}
      >
        <div className="w-full max-w-md rounded-[2rem] border border-black/10 bg-white/85 p-8 text-center shadow-2xl backdrop-blur-md">
          <Clock
            className="mx-auto h-9 w-9"
            style={{ color: state.accentColor || "#E14B65" }}
          />
          <p className="mt-4 font-mono text-xs uppercase tracking-widest text-[#6B625B]">
            Scheduled surprise for {state.recipientName}
          </p>
          <h1 className="mt-2 font-serif text-3xl italic text-[#1C1917]">
            Almost time to open.
          </h1>
          <p className="mt-2 text-xs text-[#6B625B]">
            Unlocks on {new Date(state.unlockAt).toLocaleString()}
          </p>

          <div className="mt-7 grid grid-cols-4 gap-2 font-mono">
            {[
              [timeLeft.days, "Days"],
              [String(timeLeft.hrs).padStart(2, "0"), "Hours"],
              [String(timeLeft.min).padStart(2, "0"), "Min"],
              [String(timeLeft.sec).padStart(2, "0"), "Sec"],
            ].map(([val, lbl]) => (
              <div key={lbl} className="rounded-2xl bg-white/90 py-3 shadow-xs">
                <div className="text-xl font-semibold text-[#1C1917]">{val}</div>
                <div className="text-[10px] text-[#6B625B]">{lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (state.lockedByPassword) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1220] p-4">
        <div className="w-full max-w-md rounded-[2rem] border border-[#D5E3E0] bg-white p-8 text-center shadow-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF4F1]">
            <Lock className="h-6 w-6 text-[#064E4B]" />
          </div>
          <h1 className="mt-4 font-serif text-3xl italic text-[#0B2524]">
            Private gift for {state.recipientName}
          </h1>
          <p className="mt-2 text-xs text-[#4E6765]">
            Enter the secret passcode shared with you to unlock this page.
          </p>

          <form onSubmit={handleUnlock} className="mt-6 space-y-3">
            <input
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter passcode"
              className="w-full rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-4 py-3 text-center text-sm focus:border-[#064E4B] focus:outline-none"
            />
            {unlockError && <p className="text-xs text-rose-600">{unlockError}</p>}
            <button
              type="submit"
              className="w-full rounded-full bg-[#064E4B] py-3 text-sm font-medium text-white transition hover:bg-[#08635F]"
            >
              Unlock gift
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <GiftExperience
      gift={state.gift}
      allowReaction
      standalone
      onSubmitReaction={handleSubmitReaction}
    />
  );
}
