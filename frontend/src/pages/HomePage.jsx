import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Disc3,
  Flame,
  Heart,
  Lock,
  Music,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import TemplateCard from "../components/TemplateCard";
import { apiRequest } from "../lib/api";

const HERO_PHRASES = ["I love you", "Happy birthday", "I’m sorry", "Thank you"];

const HERO_QUICK_LINKS = [
  { label: "The Door to Your Special Day", slug: "knock-birthday-room", emoji: "🎂" },
  { label: "Moonlit Dock: Sky Lanterns", slug: "knock-memory-room", emoji: "💖" },
  { label: "Knock Twice: I'm Sorry", slug: "knock-apology-room", emoji: "🕊️" },
  { label: "The Midnight Train to You", slug: "3d-midnight-train", emoji: "🚆" },
];

export default function HomePage() {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [heroTab, setHeroTab] = useState("birthday");
  const [heroCandles, setHeroCandles] = useState([true, true, true]);
  const [templates, setTemplates] = useState([]);
  const [loveNotes, setLoveNotes] = useState([]);
  const [selectedOccasion, setSelectedOccasion] = useState("All");
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [countdownSec, setCountdownSec] = useState(124 * 86400 + 8 * 3600 + 42 * 60 + 17);

  useEffect(() => {
    const phraseTimer = setInterval(() => {
      setPhraseIdx((i) => (i + 1) % HERO_PHRASES.length);
    }, 2600);
    const tickTimer = setInterval(() => {
      setCountdownSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => {
      clearInterval(phraseTimer);
      clearInterval(tickTimer);
    };
  }, []);

  useEffect(() => {
    Promise.all([apiRequest("/templates"), apiRequest("/love-notes")])
      .then(([tplData, noteData]) => {
        setTemplates(tplData.templates || []);
        setLoveNotes(noteData.loveNotes || []);
        setApiError("");
      })
      .catch((err) => {
        setApiError(err.message || "Could not connect to backend API.");
      })
      .finally(() => setLoading(false));
  }, []);

  const days = Math.floor(countdownSec / 86400);
  const hours = Math.floor((countdownSec % 86400) / 3600);
  const mins = Math.floor((countdownSec % 3600) / 60);
  const secs = countdownSec % 60;

  const occasions = ["All", ...Array.from(new Set(templates.map((t) => t.occasion)))];
  const prioritizedTemplates = [...templates].sort((a, b) => {
    const score = (t) =>
      t.slug === "knock-birthday-room"
        ? 10
        : (t.previewStyle || "").startsWith("three-room-")
          ? 3
          : (t.previewStyle || "").startsWith("three-")
            ? 2
            : t.isNewTemplate
              ? 1
              : 0;
    return score(b) - score(a);
  });
  const filteredTemplates =
    selectedOccasion === "All"
      ? prioritizedTemplates
      : prioritizedTemplates.filter((t) => t.occasion === selectedOccasion);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-dot-paper relative overflow-hidden border-b border-[#D5E3E0]/90">
        {/* Ambient Logo-Matched Glows (Teal & Gold) */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#99F6E4]/40 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 top-12 h-96 w-96 rounded-full bg-[#FDE68A]/45 blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-4 pb-14 pt-6 sm:px-6 lg:pb-16 lg:pt-10">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Left Copy & CTAs */}
            <div className="lg:col-span-6">
              <h1 className="text-4xl font-semibold leading-[1.06] tracking-tight text-[#0B2524] sm:text-6xl lg:text-[4.15rem]">
                Say{" "}
                <span className="block font-serif italic text-[#0D8A82] underline decoration-[#F5B73B] decoration-4 underline-offset-8">
                  {HERO_PHRASES[phraseIdx]}
                </span>{" "}
                beautifully.
              </h1>

              <p className="mt-6 max-w-lg text-lg leading-relaxed text-[#4E6765]">
                A tiny, interactive gift website made for{" "}
                <span className="font-medium text-[#064E4B]">one person</span>. Fill it with your words, Polaroid memories, their favourite song, and little surprises—then share one private link forever.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/templates"
                  className="inline-flex items-center gap-2 rounded-full bg-[#064E4B] px-7 py-3.5 text-sm font-medium text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#08635F]"
                >
                  <Sparkles className="h-4 w-4 text-[#FBBF24]" />
                  <span>Browse templates</span>
                  <ArrowUpRight className="h-4 w-4 text-[#FDE68A]" />
                </Link>
                <a
                  href="#how"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C6DBD6] bg-white/95 px-6 py-3.5 text-sm font-medium text-[#064E4B] transition hover:bg-[#EAF4F1]"
                >
                  <span>See how it works</span>
                </a>
              </div>

              {/* Quick Occasion Shortcuts */}
              <div className="mt-7 flex flex-wrap items-center gap-2">
                <span className="mr-1 font-mono text-[11px] text-[#4E6765]">Try one:</span>
                {HERO_QUICK_LINKS.map((item) => (
                  <Link
                    key={item.slug}
                    to={`/studio/${item.slug}`}
                    className="inline-flex items-center gap-1 rounded-full border border-[#D5E3E0] bg-white/90 px-3 py-1 text-xs font-medium text-[#0B2524] transition hover:border-[#D98A16] hover:bg-[#FFFBEB]"
                  >
                    <span>{item.emoji}</span>
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>

              {/* Stats Bar */}
              <div className="mt-9 grid grid-cols-3 gap-2 border-t border-[#D5E3E0] pt-6 sm:gap-4">
                <div>
                  <p className="text-xl font-semibold text-[#064E4B] sm:text-2xl">{templates.length || 24}</p>
                  <p className="font-mono text-[11px] text-[#4E6765] sm:text-xs">curated templates</p>
                </div>
                <div>
                  <p className="text-xl font-semibold text-[#064E4B] sm:text-2xl">₹99</p>
                  <p className="font-mono text-[11px] text-[#4E6765] sm:text-xs">once · never expires</p>
                </div>
                <div>
                  <p className="text-xl font-semibold text-[#064E4B] sm:text-2xl">5 min</p>
                  <p className="font-mono text-[11px] text-[#4E6765] sm:text-xs">in your browser</p>
                </div>
              </div>
            </div>

            {/* Right Interactive Showcase Stage */}
            <div className="relative flex items-center justify-center py-6 lg:col-span-6">
              {/* Floating Top-Left Wax-Sealed Note */}
              <div className="animate-float-slow absolute -left-2 top-2 z-20 hidden w-48 -rotate-6 rounded-2xl border border-[#E7DFC8] bg-white p-3.5 shadow-lg sm:block">
                <div className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#D98A16] text-[11px] text-white shadow-sm">
                  ✦
                </div>
                <p className="font-serif text-sm italic text-[#064E4B]">Dear Meher,</p>
                <p className="mt-1 text-[11px] leading-relaxed text-[#4E6765]">
                  I miss the way you hum when you cook.
                </p>
              </div>

              {/* Floating Top-Right Polaroid */}
              <div className="absolute -right-2 top-6 z-20 hidden w-40 rotate-6 rounded-2xl border border-[#D5E3E0] bg-white p-2 pb-3 shadow-lg sm:block">
                <div className="mx-auto -mt-3.5 mb-1.5 h-3 w-10 bg-[#FDE68A]/90" />
                <img
                  src="https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=500&q=80"
                  alt="Couple memory"
                  className="h-24 w-full rounded-xl object-cover"
                />
                <p className="mt-1.5 text-center font-mono text-[10px] text-[#4E6765]">
                  Lonavala rain ✦
                </p>
              </div>

              {/* Center Interactive Mini Phone (Emerald Teal Bezel) */}
              <div className="relative z-10 w-full max-w-[310px] rounded-[2.5rem] border-[6px] border-[#064E4B] bg-[#064E4B] p-1.5 shadow-2xl">
                <div className="mb-1.5 flex items-center justify-between px-3 pt-1 font-mono text-[10px] text-[#A7D7D2]">
                  <span>9:41</span>
                  <span className="rounded-full bg-[#043937] px-2.5 py-0.5 text-[10px] text-[#FDE68A]">
                    wishsite.to/for/maya
                  </span>
                  <span>✦</span>
                </div>

                <div className="flex h-[390px] flex-col justify-between overflow-hidden rounded-[2rem] bg-[#FFFDF7] p-5 text-[#0B2524]">
                  {/* Interactive Hero Scene Tabs */}
                  <div className="flex justify-center gap-1 rounded-full bg-[#EAF4F1] p-1 shadow-2xs">
                    {[
                      ["birthday", "🎂 Wish"],
                      ["letter", "💌 Letter"],
                      ["photos", "📸 Photos"],
                    ].map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setHeroTab(key)}
                        className={`flex-1 rounded-full py-1 text-[11px] font-medium transition ${
                          heroTab === key
                            ? "bg-[#064E4B] text-white"
                            : "text-[#4E6765] hover:text-[#064E4B]"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {heroTab === "birthday" && (
                    <div className="my-auto text-center">
                      <span className="rounded-full bg-[#FFE4B5] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#B45309]">
                        27 today!
                      </span>
                      <h2 className="mt-2 font-serif text-2xl italic text-[#1C1917]">
                        Make a wish, Maya.
                      </h2>
                      <p className="mt-1 text-[11px] text-[#6B625B]">
                        {heroCandles.every((c) => !c)
                          ? "Wish locked in! ✨"
                          : "Tap the candles to blow them out"}
                      </p>

                      {/* Clickable Birthday Cake */}
                      <div className="mt-4 flex flex-col items-center">
                        <div className="flex items-end gap-4">
                          {heroCandles.map((lit, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() =>
                                setHeroCandles((prev) =>
                                  prev.map((v, idx) => (idx === i ? false : v)),
                                )
                              }
                              className="group flex flex-col items-center focus:outline-none"
                              title="Tap to blow out"
                            >
                              <div className="flex h-6 items-center">
                                {lit ? (
                                  <Flame className="animate-flame h-5 w-5 fill-amber-400 text-orange-500 transition group-hover:scale-110" />
                                ) : (
                                  <span className="text-[11px] text-zinc-400">💨</span>
                                )}
                              </div>
                              <div className="h-9 w-2.5 rounded-t bg-rose-300" />
                            </button>
                          ))}
                        </div>
                        <div className="h-4 w-28 rounded-t-xl bg-white shadow-2xs" />
                        <div className="h-6 w-32 rounded-b-xl bg-[#FDE2E4] shadow-sm" />
                      </div>

                      {heroCandles.every((c) => !c) && (
                        <button
                          type="button"
                          onClick={() => setHeroCandles([true, true, true])}
                          className="mt-3 font-mono text-[10px] text-[#B45309] underline"
                        >
                          Relight candles
                        </button>
                      )}
                    </div>
                  )}

                  {heroTab === "letter" && (
                    <div className="bg-lined-paper my-auto rounded-2xl border border-[#EAE1D6] bg-white p-4 text-left shadow-xs">
                      <p className="font-serif text-lg italic text-[#1C1917]">Dear Maya,</p>
                      <p className="mt-2 text-xs leading-[24px] text-[#443D38]">
                        Somehow you still make every ordinary Tuesday feel like a celebration. Here’s to late-night chai and all our best days ahead.
                      </p>
                      <p className="mt-3 text-right font-serif text-sm italic text-[#E14B65]">
                        — Always, Rohan
                      </p>
                    </div>
                  )}

                  {heroTab === "photos" && (
                    <div className="my-auto grid grid-cols-2 gap-2.5">
                      <div className="-rotate-2 rounded-xl bg-white p-1.5 pb-2.5 shadow-sm">
                        <img
                          src="https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=400&q=80"
                          alt=""
                          className="h-24 w-full rounded-lg object-cover"
                        />
                        <p className="mt-1 font-mono text-[9px] text-[#6B625B]">Confetti night</p>
                      </div>
                      <div className="rotate-2 rounded-xl bg-white p-1.5 pb-2.5 shadow-sm">
                        <img
                          src="https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=400&q=80"
                          alt=""
                          className="h-24 w-full rounded-lg object-cover"
                        />
                        <p className="mt-1 font-mono text-[9px] text-[#6B625B]">Us, honestly</p>
                      </div>
                    </div>
                  )}

                  <Link
                    to="/studio/make-a-wish"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#064E4B] py-2.5 text-xs font-medium text-white transition hover:bg-[#08635F]"
                  >
                    <span>Customize this page</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#FDE68A]" />
                  </Link>
                </div>
              </div>

              {/* Floating Bottom-Left Live Countdown Card */}
              <div className="absolute -left-2 bottom-4 z-20 hidden w-52 rounded-2xl border border-[#B5D6CE] bg-[#EAF4F1]/95 p-3.5 shadow-lg backdrop-blur-xs sm:block">
                <div className="flex items-center justify-between font-mono text-[10px] text-[#064E4B]">
                  <span>Unlocks at midnight</span>
                  <span>🔒</span>
                </div>
                <div className="mt-2 grid grid-cols-4 gap-1 text-center font-mono">
                  {[
                    [days, "D"],
                    [String(hours).padStart(2, "0"), "H"],
                    [String(mins).padStart(2, "0"), "M"],
                    [String(secs).padStart(2, "0"), "S"],
                  ].map(([val, lbl]) => (
                    <div key={lbl} className="rounded-lg bg-white/95 py-1">
                      <div className="text-xs font-semibold text-[#064E4B]">{val}</div>
                      <div className="text-[8px] text-[#4E6765]">{lbl}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Floating Bottom-Right Music Pill */}
              <div className="animate-float-slow absolute -right-1 bottom-10 z-20 hidden items-center gap-2.5 rounded-full border border-[#D5E3E0] bg-white px-3.5 py-2 shadow-lg sm:flex">
                <Disc3 className="animate-spin-slow h-5 w-5 text-[#D98A16]" />
                <div className="text-left">
                  <p className="text-[11px] font-semibold leading-none text-[#064E4B]">
                    “our song”
                  </p>
                  <p className="mt-0.5 font-mono text-[9px] text-[#4E6765]">now playing ♪</p>
                </div>
              </div>
            </div>
          </div>

          {/* Trust Strip */}
          <div className="mt-12 grid gap-3 rounded-2xl border border-[#D5E3E0] bg-white/85 p-4 backdrop-blur-xs sm:grid-cols-2 lg:grid-cols-4">
            {[
              "Make it in your browser, no app",
              "Pay once, yours forever",
              "Private link, optional password",
              "Opens at the exact moment you pick",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2 text-xs font-medium text-[#0B2524]">
                <span className="text-[#D98A16]">✦</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Templates Showcase */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-[#D98A16]">
              Curated designs
            </span>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#0B2524] sm:text-4xl">
              Start with a <span className="font-serif italic text-[#0D8A82]">template.</span>
            </h2>
          </div>
          <Link
            to="/templates"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#064E4B] hover:text-[#D98A16]"
          >
            <span>See all {templates.length} templates</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {occasions.map((occ) => (
            <button
              key={occ}
              type="button"
              onClick={() => setSelectedOccasion(occ)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                selectedOccasion === occ
                  ? "bg-[#064E4B] text-white"
                  : "border border-[#D5E3E0] bg-white text-[#4E6765] hover:text-[#064E4B]"
              }`}
            >
              {occ}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-96 animate-pulse rounded-[1.75rem] bg-[#E2ECEA]" />
            ))}
          </div>
        ) : apiError ? (
          <div className="mt-8 rounded-3xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
            Could not load templates from the backend ({apiError}). Make sure the backend server is running on port 5000.
          </div>
        ) : (
          <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTemplates.map((template) => (
              <TemplateCard key={template._id || template.slug} template={template} />
            ))}
          </div>
        )}
      </section>

      {/* How it works */}
      <section id="how" className="border-y border-[#D5E3E0] bg-[#ECF4F2]/75 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-xl">
            <span className="font-mono text-xs uppercase tracking-wider text-[#4E6765]">
              How it works
            </span>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#0B2524] sm:text-4xl">
              Ready in <span className="font-serif italic text-[#0D8A82]">five minutes.</span>
            </h2>
            <p className="mt-3 text-base text-[#4E6765]">
              No app, no design skills. Everything works right in your browser.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                num: "01",
                title: "Pick a design",
                desc: "Birthday, anniversary, sorry, or just because.",
              },
              {
                num: "02",
                title: "Make it yours",
                desc: "Your words, photos and a song. Updates live as you type.",
              },
              {
                num: "03",
                title: "Pay once",
                desc: "₹99, one time. No subscription. Never expires.",
              },
              {
                num: "04",
                title: "Share the link",
                desc: "WhatsApp it or print the QR. Add a password if you like.",
              },
            ].map((step) => (
              <div
                key={step.num}
                className="rounded-3xl border border-[#D5E3E0] bg-white p-6 shadow-2xs"
              >
                <span className="font-mono text-xs font-semibold text-[#D98A16]">{step.num}</span>
                <h3 className="mt-3 text-lg font-semibold text-[#0B2524]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4E6765]">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Details Bento */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="max-w-xl">
          <span className="font-mono text-xs uppercase tracking-wider text-[#4E6765]">Details</span>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#0B2524] sm:text-4xl">
            Every detail, <span className="font-serif italic text-[#0D8A82]">considered.</span>
          </h2>
          <p className="mt-3 text-base text-[#4E6765]">
            Little touches that turn a message into a moment they’ll come back to again and again.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <div className="rounded-3xl border border-[#D5E3E0] bg-white p-6">
            <Clock className="h-6 w-6 text-[#D98A16]" />
            <h3 className="mt-4 text-lg font-semibold text-[#0B2524]">Opens at the perfect moment</h3>
            <p className="mt-2 text-sm text-[#4E6765]">
              Schedule your gift to unlock at midnight on their birthday—or the second your flight lands.
            </p>
          </div>
          <div className="rounded-3xl border border-[#D5E3E0] bg-white p-6">
            <Music className="h-6 w-6 text-[#0D8A82]" />
            <h3 className="mt-4 text-lg font-semibold text-[#0B2524]">Your song, on cue</h3>
            <p className="mt-2 text-sm text-[#4E6765]">
              Add the soundtrack that plays softly as they open the envelope and read your letter.
            </p>
          </div>
          <div className="rounded-3xl border border-[#D5E3E0] bg-white p-6">
            <Lock className="h-6 w-6 text-[#064E4B]" />
            <h3 className="mt-4 text-lg font-semibold text-[#0B2524]">Private by design</h3>
            <p className="mt-2 text-sm text-[#4E6765]">
              Only the person with your link can open it. Add a secret passcode for extra peace of mind.
            </p>
          </div>
        </div>
      </section>

      {/* Real DMs & Reactions */}
      <section
        id="love-notes"
        className="overflow-hidden border-t border-[#D5E3E0] bg-gradient-to-b from-[#ECF4F2]/80 to-[#F7FAF9] py-20"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FDE68A] bg-[#FEF3C7] px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-[#92400E]">
              <span>✦</span>
              <span>Real DMs &amp; Reactions</span>
            </span>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#0B2524] sm:text-5xl">
              Straight from <span className="font-serif italic text-[#0D8A82]">the DMs.</span>
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[#4E6765]">
              No scripted reviews or corporate ratings. Just unfiltered messages and real reactions from people who made their person feel truly loved.
            </p>
          </div>
        </div>

        {loveNotes.length > 0 && (
          <div className="marquee-track mt-12 space-y-5">
            {/* Row 1 */}
            <div className="flex w-max animate-marquee-left gap-5 px-4">
              {[...loveNotes, ...loveNotes].map((note, idx) => {
                const isDark = idx % 3 === 1;
                return (
                  <div
                    key={`r1-${note._id || idx}-${idx}`}
                    className={`relative w-[330px] shrink-0 rounded-3xl rounded-bl-md border p-5 shadow-sm transition hover:-translate-y-0.5 ${
                      isDark
                        ? "border-[#043937] bg-[#064E4B] text-[#F7FAF9]"
                        : "border-[#D5E3E0] bg-white text-[#0B2524]"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span
                        className={`font-mono ${
                          isDark ? "text-[#99D5CE]" : "text-[#4E6765]"
                        }`}
                      >
                        DM · {note.occasion}
                      </span>
                      <span
                        className={`font-medium ${
                          isDark ? "text-[#FDE68A]" : "text-[#0D8A82]"
                        }`}
                      >
                        {note.authorName}
                      </span>
                    </div>

                    <p
                      className={`mt-3 text-sm leading-relaxed ${
                        isDark ? "text-[#EDF7F5]" : "text-[#294442]"
                      }`}
                    >
                      “{note.message}”
                    </p>

                    <span
                      className={`absolute -bottom-2.5 right-4 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs shadow-xs ${
                        isDark
                          ? "border-[#0A6E69] bg-[#043937] text-white"
                          : "border-[#E7DFC8] bg-[#FFFBEB] text-[#0B2524]"
                      }`}
                    >
                      {note.badge || "❤️"}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Row 2 (Reverse Direction) */}
            <div className="flex w-max animate-marquee-right gap-5 px-4">
              {[...loveNotes.slice().reverse(), ...loveNotes.slice().reverse()].map((note, idx) => {
                const isMint = idx % 3 === 0;
                return (
                  <div
                    key={`r2-${note._id || idx}-${idx}`}
                    className={`relative w-[330px] shrink-0 rounded-3xl rounded-br-md border p-5 shadow-sm transition hover:-translate-y-0.5 ${
                      isMint
                        ? "border-[#BAE2DC] bg-[#EAF4F1] text-[#0B2524]"
                        : "border-[#D5E3E0] bg-white text-[#0B2524]"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono text-[#4E6765]">DM · {note.occasion}</span>
                      <span className="font-medium text-[#064E4B]">{note.authorName}</span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#294442]">
                      “{note.message}”
                    </p>

                    <span className="absolute -bottom-2.5 left-4 inline-flex items-center gap-1 rounded-full border border-[#D5E3E0] bg-white px-2.5 py-0.5 text-xs shadow-xs">
                      {note.badge || "❤️"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6">
        <div className="rounded-[2.5rem] border border-[#D5E3E0] bg-white px-6 py-14 shadow-sm">
          <ShieldCheck className="mx-auto h-8 w-8 text-[#D98A16]" />
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#0B2524] sm:text-4xl">
            Someone’s waiting <span className="font-serif italic text-[#0D8A82]">to hear it.</span>
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-[#4E6765]">
            Pick a template, pour your heart in, and send it in five minutes.
          </p>
          <Link
            to="/templates"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#064E4B] px-7 py-3.5 text-sm font-medium text-white transition hover:bg-[#08635F]"
          >
            <Heart className="h-4 w-4 fill-[#FBBF24] text-[#FBBF24]" />
            <span>Start gifting</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
