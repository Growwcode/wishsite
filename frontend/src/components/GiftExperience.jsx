import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Disc3,
  Film,
  Flame,
  Flag,
  Gamepad2,
  Heart,
  Moon,
  Music,
  Pause,
  Plane,
  Play,
  Receipt,
  Send,
  Sparkles,
  Stamp,
  Star,
  Terminal,
} from "lucide-react";
import { useEffect, useState } from "react";
import { startAmbientMusic, stopAmbientMusic } from "../lib/audio";
import ThreeGiftScene from "./ThreeGiftScene";
import ThreeStoryRoom from "./ThreeStoryRoom";

const THREE_STYLE_MAP = {
  "three-lanterns": "lanterns",
  "three-cosmos": "cosmos",
  "three-heart": "heart",
  "three-rain": "rain",
  "three-fireflies": "fireflies",
  "three-wishorbs": "wishorbs",
  "unsent-letters": "lanterns",
  "quiet-distance": "cosmos",
  "years-of-you": "heart",
  "still-here": "rain",
  "candle-in-the-dark": "fireflies",
  "another-candle": "wishorbs",
};

export default function GiftExperience({
  gift,
  allowReaction = false,
  onSubmitReaction,
  compact = false,
  activePage,
  onPageChange,
}) {
  const [internalPage, setInternalPage] = useState(0);
  const page = activePage !== undefined ? activePage : internalPage;
  const setPage = (nextOrFn) => {
    const resolved = typeof nextOrFn === "function" ? nextOrFn(page) : nextOrFn;
    if (onPageChange) {
      onPageChange(resolved);
    }
    if (activePage === undefined) {
      setInternalPage(resolved);
    }
  };

  const [playingMusic, setPlayingMusic] = useState(false);
  const [candlesLit, setCandlesLit] = useState([true, true, true]);
  const [heartsCollected, setHeartsCollected] = useState(0);
  const [truceAccepted, setTruceAccepted] = useState(false);
  const [madTaps, setMadTaps] = useState(0);
  const [flippedCard, setFlippedCard] = useState(null);
  const [wishJarIdx, setWishJarIdx] = useState(-1);
  const [xpScore, setXpScore] = useState(40);
  const [redeemedCoupons, setRedeemedCoupons] = useState([]);
  const [diagProgress, setDiagProgress] = useState(0);
  const [starsLit, setStarsLit] = useState([true, false, false, false]);
  const [balloonsPopped, setBalloonsPopped] = useState([false, false, false, false]);
  const [ovationCount, setOvationCount] = useState(0);
  const [chatHearted, setChatHearted] = useState(false);
  const [threePulse, setThreePulse] = useState(0);
  const [threeActionCount, setThreeActionCount] = useState(0);

  const [reactionEmoji, setReactionEmoji] = useState("❤️");
  const [reactionMsg, setReactionMsg] = useState("");
  const [reactionSent, setReactionSent] = useState(false);
  const [sendingReaction, setSendingReaction] = useState(false);

  useEffect(() => {
    return () => {
      stopAmbientMusic();
    };
  }, []);

  const toggleMusic = () => {
    if (playingMusic) {
      stopAmbientMusic();
      setPlayingMusic(false);
    } else {
      startAmbientMusic();
      setPlayingMusic(true);
    }
  };

  const tplSlug = (gift?.templateSlug || gift?.slug || "").toLowerCase();
  const accent = gift?.accentColor || "#0D8A82";
  const themeBg = gift?.themeColor || "#EAF4F1";
  const style = gift?.previewStyle || "birthday";
  const gameType = gift?.interactiveGameType || "hearts";

  // Bespoke theme flags
  const isMidnightChat = tplSlug === "midnight-notes";
  const isBoardingPass = tplSlug === "miles-apart";
  const isNightSky = tplSlug === "same-sky";
  const isWishJar = tplSlug === "wish-jar";
  const isVinyl = tplSlug === "vinyl-memories";
  const isArcade = tplSlug === "player-one";
  const isCinema = tplSlug === "main-character";
  const isReceipt = tplSlug === "receipt-of-us";
  const isPatchNotes = tplSlug === "patch-notes";
  const isTimeline = tplSlug === "our-timeline";
  const isPostcard = tplSlug === "secret-envelope";
  const isCoffeeTruce = tplSlug === "coffee-truce";
  const isCongrats = tplSlug === "you-did-it";
  const isEvidence = tplSlug === "partner-in-crime" || tplSlug === "chaos-magazine";
  const threeSceneType = THREE_STYLE_MAP[style] || THREE_STYLE_MAP[tplSlug] || "";
  const isThreeTemplate = Boolean(threeSceneType);
  const isThreeRoom =
    style.startsWith("three-room-") ||
    tplSlug.startsWith("knock-") ||
    tplSlug.startsWith("3d-");

  if (isThreeRoom) {
    const roomStageMap = {
      0: "door",
      1: "open",
      2: "open",
      3: "question",
      4: "open",
    };
    return (
      <ThreeStoryRoom
        gift={gift}
        allowReaction={allowReaction}
        onSubmitReaction={onSubmitReaction}
        compact={compact}
        forcedStage={
          activePage !== undefined ? roomStageMap[activePage] : undefined
        }
      />
    );
  }

  const isDarkTheme =
    isThreeTemplate ||
    isMidnightChat ||
    isBoardingPass ||
    isNightSky ||
    isWishJar ||
    isVinyl ||
    isArcade ||
    isCinema;

  const photos = gift?.photos?.length
    ? gift.photos
    : [
        {
          url: "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=800&q=80",
          caption: "Favourite memory together",
        },
      ];
  const memoryCards = gift?.memoryCards?.length
    ? gift.memoryCards
    : [
        { title: "Little thing #1", caption: "You always make ordinary days feel lighter." },
        { title: "Little thing #2", caption: "Thank you for being in my corner." },
      ];

  const totalPages = 5;
  const allCandlesOut = candlesLit.every((c) => !c);

  const handleReactionSubmit = async (e) => {
    e.preventDefault();
    if (!onSubmitReaction) return;
    setSendingReaction(true);
    try {
      await onSubmitReaction({ emoji: reactionEmoji, message: reactionMsg });
      setReactionSent(true);
      setReactionMsg("");
    } finally {
      setSendingReaction(false);
    }
  };

  // Shell background classes per world
  const getShellClasses = () => {
    if (isThreeTemplate) {
      if (threeSceneType === "heart") return "border-[#4C0519] bg-[#160710] text-white";
      if (threeSceneType === "fireflies") return "border-[#064E3B] bg-[#041A17] text-white";
      if (threeSceneType === "rain") return "border-[#1E3A8A] bg-[#0B1324] text-white";
      if (threeSceneType === "wishorbs") return "border-[#78350F] bg-[#171108] text-white";
      if (threeSceneType === "cosmos") return "border-[#312E81] bg-[#06091A] text-white";
      return "border-[#334155] bg-[#0D1321] text-white";
    }
    if (isMidnightChat) return "border-[#2D254D] bg-[#131022] text-white";
    if (isBoardingPass) return "border-[#3B2E7E] bg-gradient-to-b from-[#1E1B4B] to-[#312E81] text-white";
    if (isNightSky) return "border-[#283068] bg-gradient-to-b from-[#090D1E] via-[#171B3D] to-[#262559] text-white";
    if (isWishJar) return "border-[#1E4B37] bg-gradient-to-b from-[#0E2219] to-[#1D4734] text-white";
    if (isVinyl) return "border-[#3B3026] bg-[#141210] text-white";
    if (isArcade) return "border-[#1F4E3B] bg-[#0B1F17] text-[#D1FAE5]";
    if (isCinema) return "border-[#5E1A42] bg-gradient-to-b from-[#2B0C1F] via-[#3E102C] to-[#220919] text-[#FCE7F3]";
    if (isReceipt) return "border-[#D1D5DB] bg-[#E5E7EB] text-[#111827]";
    return "bg-dot-paper border-[#D5E3E0] bg-[#F7FAF9] text-[#0B2524]";
  };

  const renderCover = () => {
    if (isThreeTemplate) {
      const actionLabel =
        threeSceneType === "lanterns"
          ? "Read the unsent letters"
          : threeSceneType === "cosmos"
            ? "Cross the miles"
            : threeSceneType === "rain"
              ? "Read when you're ready"
              : threeSceneType === "heart"
                ? "Open our story"
                : threeSceneType === "fireflies"
                  ? "Sit with me awhile"
                  : "Unwrap your year";
      return (
        <div className="animate-pop-in mx-auto flex h-full max-w-sm flex-col justify-between py-2 text-center">
          <span className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/40 px-3 py-1 font-mono text-[10px] text-amber-200 backdrop-blur-md">
            <Sparkles className="h-3 w-3" /> Interactive 3D · Drag or tap background
          </span>

          <div className="mt-auto rounded-3xl border border-white/15 bg-black/45 p-5 backdrop-blur-md">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/70">
              Made deeply for
            </p>
            <h2 className="mt-1 font-serif text-4xl italic text-white">
              {gift?.recipientName || "You"}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/85">{gift?.headline}</p>
            <p className="mt-3 font-mono text-[11px] text-amber-200/80">
              From {gift?.senderName}
            </p>
            <button
              type="button"
              onClick={() => setPage(1)}
              className="mt-5 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold text-[#0B1324] shadow-lg transition hover:opacity-95"
              style={{ backgroundColor: accent }}
            >
              <span>{actionLabel}</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      );
    }

    if (isVinyl) {
      return (
        <div className="animate-pop-in mx-auto max-w-sm text-center">
          <div className="relative mx-auto flex h-36 w-36 items-center justify-center">
            <div className="animate-spin-slow flex h-32 w-32 items-center justify-center rounded-full border border-zinc-700 bg-[radial-gradient(circle,#27272a_18%,#09090b_20%,#18181b_48%,#09090b_50%,#18181b_76%,#09090b_100%)] shadow-2xl">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-400 font-mono text-[9px] font-bold text-[#141210]">
                SIDE B
              </div>
            </div>
          </div>
          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.25em] text-amber-300">
            LP Record · 33 RPM
          </p>
          <h2 className="mt-1 font-serif text-4xl italic text-amber-100">
            {gift?.recipientName}
          </h2>
          <p className="mt-2 text-sm text-zinc-300">{gift?.headline}</p>
          <button
            type="button"
            onClick={() => setPage(1)}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-2.5 text-xs font-semibold text-[#141210] shadow-md transition hover:bg-amber-300"
          >
            <Disc3 className="h-4 w-4" />
            <span>Drop the needle</span>
          </button>
        </div>
      );
    }

    if (isArcade) {
      return (
        <div className="animate-pop-in mx-auto max-w-sm rounded-2xl border-2 border-emerald-400/35 bg-[#102E22] p-6 text-center font-mono shadow-inner">
          <div className="flex justify-between text-[10px] text-emerald-300">
            <span>PLAYER 1</span>
            <span className="text-rose-400">♥♥♥♥♥</span>
          </div>
          <Gamepad2 className="mx-auto mt-4 h-10 w-10 text-emerald-300" />
          <p className="mt-3 text-xs text-emerald-200">CO-OP EDITION FOR</p>
          <h2 className="mt-1 text-3xl font-bold tracking-wider text-white">
            {gift?.recipientName?.toUpperCase()}
          </h2>
          <p className="mt-2 text-xs text-emerald-200/90">{gift?.headline}</p>
          <button
            type="button"
            onClick={() => setPage(1)}
            className="mt-6 inline-flex animate-pulse items-center gap-2 rounded-lg bg-emerald-400 px-5 py-2.5 text-xs font-bold text-[#0B1F17]"
          >
            <span>▸ PRESS START</span>
          </button>
        </div>
      );
    }

    if (isCinema) {
      return (
        <div className="animate-pop-in mx-auto max-w-sm text-center">
          <span className="inline-flex items-center gap-1 rounded-full border border-pink-400/40 bg-white/10 px-3 py-1 font-mono text-[10px] tracking-widest text-pink-200">
            <Film className="h-3.5 w-3.5" /> PREMIERE SCREENING · ADMIT ONE
          </span>
          <div className="relative mt-4 rounded-2xl border border-pink-300/35 bg-white/10 p-6 backdrop-blur-md">
            <div className="absolute -left-2.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-[#2B0C1F]" />
            <div className="absolute -right-2.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-[#2B0C1F]" />
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-pink-300">
              Now Starring
            </p>
            <h2 className="mt-1 font-serif text-4xl italic text-white">
              {gift?.recipientName}
            </h2>
            <p className="mt-2 text-xs text-pink-100">{gift?.headline}</p>
          </div>
          <button
            type="button"
            onClick={() => setPage(1)}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-pink-500 px-6 py-2.5 text-xs font-semibold text-white shadow-lg hover:bg-pink-400"
          >
            <span>Enter theatre</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      );
    }

    if (isBoardingPass) {
      return (
        <div className="animate-pop-in mx-auto w-full max-w-sm text-center">
          <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-md">
            <p className="font-mono text-[10px] uppercase tracking-widest text-indigo-200">
              Boarding Pass · Seat Forever
            </p>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <p className="font-mono text-2xl font-bold">YOU</p>
                <p className="font-mono text-[10px] text-indigo-200">{gift?.senderName}</p>
              </div>
              <Plane className="h-5 w-5 text-pink-300" />
              <div>
                <p className="font-mono text-2xl font-bold">HER</p>
                <p className="font-mono text-[10px] text-indigo-200">{gift?.recipientName}</p>
              </div>
            </div>
            <p className="mt-4 border-t border-dashed border-white/25 pt-3 font-serif text-xl italic text-pink-200">
              {gift?.headline}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPage(1)}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-pink-500 px-6 py-2.5 text-xs font-semibold text-white"
          >
            <span>Board flight</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      );
    }

    if (isNightSky || isWishJar) {
      return (
        <div className="animate-pop-in mx-auto max-w-sm text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10">
            {isWishJar ? (
              <Star className="animate-twinkle h-8 w-8 fill-amber-300 text-amber-300" />
            ) : (
              <Moon className="h-8 w-8 text-amber-200" />
            )}
          </div>
          <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.25em] text-amber-200">
            {isWishJar ? "365 wishes collected for" : "Under the same moon for"}
          </p>
          <h2 className="mt-1 font-serif text-4xl italic text-white">
            {gift?.recipientName}
          </h2>
          <p className="mt-2 text-sm text-indigo-100">{gift?.headline}</p>
          <button
            type="button"
            onClick={() => setPage(1)}
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-amber-300 px-6 py-2.5 text-xs font-semibold text-[#0F172A] shadow-md hover:bg-amber-200"
          >
            <span>{isWishJar ? "Open the jar" : "Look at the sky"}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      );
    }

    if (isMidnightChat) {
      return (
        <div className="animate-pop-in mx-auto max-w-sm text-center">
          <span className="font-mono text-xs text-indigo-300">2:07 AM · New message</span>
          <div className="mt-4 rounded-2xl border border-white/15 bg-white/10 p-5 text-left backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-violet-500 to-pink-500 text-xs font-bold">
                {(gift?.senderName || "A")[0]}
              </div>
              <div>
                <p className="text-xs font-semibold">{gift?.senderName}</p>
                <span className="font-mono text-[10px] text-emerald-400">● online now</span>
              </div>
            </div>
            <p className="mt-3 font-serif text-xl italic text-pink-200">
              Hey {gift?.recipientName},
            </p>
            <p className="mt-1 text-xs text-slate-200">{gift?.headline}</p>
          </div>
          <button
            type="button"
            onClick={() => setPage(1)}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-violet-600 px-6 py-2.5 text-xs font-semibold text-white hover:bg-violet-500"
          >
            <span>Read messages</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      );
    }

    if (isReceipt) {
      return (
        <div className="animate-pop-in mx-auto w-full max-w-xs rounded-sm border border-dashed border-zinc-400 bg-white p-6 text-center font-mono shadow-lg">
          <Receipt className="mx-auto h-7 w-7 text-zinc-800" />
          <p className="mt-3 text-sm font-bold tracking-widest">FRIENDSHIP MART</p>
          <p className="mt-1 text-[11px] text-zinc-500">
            CUSTOMER: {(gift?.recipientName || "YOU").toUpperCase()}
          </p>
          <p className="mt-3 border-y border-dashed border-zinc-300 py-3 text-xs">
            {gift?.headline}
          </p>
          <button
            type="button"
            onClick={() => setPage(1)}
            className="mt-5 w-full rounded-full bg-zinc-900 py-2.5 text-xs font-semibold text-white"
          >
            Print full receipt →
          </button>
        </div>
      );
    }

    if (isPatchNotes) {
      return (
        <div className="animate-pop-in mx-auto w-full max-w-sm overflow-hidden rounded-2xl border border-[#9CD9B9] bg-white text-left shadow-md">
          <div className="flex items-center justify-between border-b border-zinc-200 bg-[#F3FAF6] px-4 py-2.5">
            <div className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </div>
            <span className="font-mono text-[10px] text-[#15803D]">system_update.pkg</span>
          </div>
          <div className="p-5 font-mono">
            <Terminal className="h-6 w-6 text-[#15803D]" />
            <p className="mt-3 text-xs text-[#15803D]">UPDATE FOR {gift?.recipientName?.toUpperCase()}</p>
            <h2 className="mt-1 text-lg font-bold text-[#1C1917]">{gift?.headline}</h2>
            <p className="mt-2 text-[11px] text-zinc-500">Shipped by {gift?.senderName}</p>
            <button
              type="button"
              onClick={() => setPage(1)}
              className="mt-5 w-full rounded-xl bg-[#15803D] py-2.5 text-xs font-semibold text-white"
            >
              Install release notes →
            </button>
          </div>
        </div>
      );
    }

    // Default / Birthday / Wax-Sealed Envelope / Postcard / Coffee Truce
    return (
      <div className="animate-pop-in mx-auto max-w-sm text-center">
        {style === "birthday" && !isCongrats ? (
          <div className="mx-auto flex flex-col items-center">
            <div className="flex gap-2.5">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex flex-col items-center">
                  <div className="animate-flame h-3.5 w-2 rounded-full bg-gradient-to-t from-orange-500 via-amber-400 to-yellow-200" />
                  <div className="mt-0.5 h-5 w-1.5 rounded-t-sm bg-rose-300" />
                </div>
              ))}
            </div>
            <div className="h-4 w-20 rounded-t-lg bg-white shadow-xs" />
            <div className="h-5 w-24 rounded-b-lg bg-[#FDE2E4] shadow-sm" />
          </div>
        ) : isCoffeeTruce ? (
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EDE0D4] shadow-sm">
            <Coffee className="h-8 w-8 text-[#7F5539]" />
          </div>
        ) : isCongrats ? (
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 shadow-sm">
            <Award className="h-8 w-8 text-blue-700" />
          </div>
        ) : (
          <div
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl shadow-sm"
            style={{ backgroundColor: themeBg }}
          >
            <Sparkles className="h-7 w-7" style={{ color: accent }} />
          </div>
        )}
        <p className="mt-5 font-mono text-xs uppercase tracking-widest text-[#4E6765]">
          {isPostcard ? "Par Avion · Special delivery for" : "A little gift page for"}
        </p>
        <h2 className="mt-1 font-serif text-4xl italic">{gift?.recipientName || "You"}</h2>
        <p className="mt-3 text-base font-medium opacity-85">{gift?.headline}</p>
        <p className="mt-4 font-mono text-xs text-[#4E6765]">From {gift?.senderName}</p>
        <button
          type="button"
          onClick={() => setPage(1)}
          className="mt-7 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:opacity-90"
          style={{ backgroundColor: accent }}
        >
          <span>{isPostcard ? "Break seal & open" : "Open your gift"}</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    );
  };

  const renderLetter = () => {
    if (isMidnightChat) {
      return (
        <div className="animate-pop-in mx-auto w-full max-w-md space-y-3 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-xs">
          <div className="flex items-center justify-between border-b border-white/10 pb-2 font-mono text-[11px] text-indigo-200">
            <span>{gift?.senderName} · online ●</span>
            <span>2:07 am</span>
          </div>
          <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-white/15 p-3.5 text-sm leading-relaxed text-slate-100">
            <p className="mb-1 font-serif italic text-pink-200">Hey {gift?.recipientName},</p>
            <p className="whitespace-pre-line">{gift?.letterBody}</p>
          </div>
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setChatHearted((v) => !v)}
              className="rounded-full bg-white/15 px-3 py-1 text-xs text-pink-200 transition hover:bg-white/25"
            >
              {chatHearted ? "🥺❤️ Reacted!" : "Tap to heart this message ♡"}
            </button>
            <span className="font-mono text-[10px] text-indigo-300">Delivered 2:07 am</span>
          </div>
        </div>
      );
    }

    if (isPatchNotes) {
      return (
        <div className="animate-pop-in mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-[#A7DFC3] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#F3FAF6] px-4 py-2.5">
            <div className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </div>
            <span className="font-mono text-[11px] text-[#15803D]">CHANGELOG.md</span>
          </div>
          <div className="p-5 font-mono text-xs leading-relaxed text-[#1F2937]">
            <p className="font-semibold text-[#115E3B]">## Dear {gift?.recipientName},</p>
            <p className="mt-3 whitespace-pre-line">{gift?.letterBody}</p>
            <p className="mt-4 text-emerald-700">+ 100% uptime guaranteed</p>
            <p className="mt-3 text-right text-[#15803D]">— Shipped by {gift?.senderName}</p>
          </div>
        </div>
      );
    }

    if (isReceipt) {
      return (
        <div className="animate-pop-in mx-auto w-full max-w-sm rounded-sm border border-dashed border-zinc-400 bg-white p-5 font-mono text-xs shadow-md">
          <div className="border-b border-dashed border-zinc-300 pb-2 text-center">
            <p className="font-bold">ITEMIZED MEMORIES</p>
            <p className="text-[10px] text-zinc-500">FOR {gift?.recipientName?.toUpperCase()}</p>
          </div>
          <p className="mt-3 whitespace-pre-line font-sans text-xs leading-relaxed text-zinc-700">
            {gift?.letterBody}
          </p>
          <div className="mt-4 border-t border-dashed border-zinc-300 pt-2 text-[10px]">
            <div className="flex justify-between font-bold">
              <span>TOTAL</span>
              <span>PRICELESS</span>
            </div>
            <p className="mt-1 text-right text-zinc-500">— {gift?.senderName}</p>
          </div>
        </div>
      );
    }

    if (isTimeline) {
      return (
        <div className="animate-pop-in mx-auto w-full max-w-md space-y-3 rounded-2xl border border-[#FBCFE8] bg-white p-5 shadow-sm">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[#BE123C]">
            Our Chapters
          </span>
          <div className="relative space-y-3 pl-5">
            <div className="absolute bottom-2 left-1.5 top-2 w-0.5 bg-[#FDA4AF]" />
            <div className="relative rounded-xl bg-[#FFF1F2] p-3 text-xs">
              <span className="absolute -left-[18px] top-3 h-2.5 w-2.5 rounded-full bg-[#BE123C]" />
              <p className="font-serif text-base italic text-[#BE123C]">
                Dear {gift?.recipientName},
              </p>
              <p className="mt-1 whitespace-pre-line leading-relaxed text-[#3F3A36]">
                {gift?.letterBody}
              </p>
            </div>
          </div>
          <p className="text-right font-serif text-sm italic text-[#BE123C]">
            — {gift?.senderName}
          </p>
        </div>
      );
    }

    if (isPostcard) {
      return (
        <div className="animate-pop-in mx-auto w-full max-w-md rounded-2xl border border-[#DFCBB0] bg-[#FFFDF8] p-5 text-[#1C1917] shadow-md">
          <div className="flex items-center justify-between border-b border-[#EFE3D2] pb-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#991B1B]">
              Airmail Postcard
            </span>
            <Stamp className="h-4 w-4 text-[#B91C1C]" />
          </div>
          <h3 className="mt-3 font-serif text-2xl italic text-[#991B1B]">
            To {gift?.recipientName},
          </h3>
          <p className="bg-lined-paper mt-2 whitespace-pre-line text-sm leading-[28px] text-[#3F3A36]">
            {gift?.letterBody}
          </p>
          <p className="mt-4 text-right font-serif text-base italic text-[#991B1B]">
            — {gift?.senderName}
          </p>
        </div>
      );
    }

    if (isThreeTemplate || isVinyl || isArcade || isCinema || isBoardingPass || isNightSky || isWishJar) {
      return (
        <div className="animate-pop-in mx-auto w-full max-w-md rounded-2xl border border-white/15 bg-black/50 p-6 backdrop-blur-md">
          <span className="font-mono text-[10px] uppercase tracking-widest opacity-75">
            {isVinyl
              ? "Album Liner Notes"
              : isArcade
                ? "Quest Briefing"
                : isCinema
                  ? "Director's Note"
                  : isBoardingPass
                    ? "In-Flight Letter"
                    : "Note"}
          </span>
          <h3 className="mt-2 font-serif text-2xl italic">
            Dear {gift?.recipientName},
          </h3>
          <p className="mt-3 whitespace-pre-line text-sm leading-relaxed opacity-90">
            {gift?.letterBody}
          </p>
          <p className="mt-5 text-right font-serif text-lg italic" style={{ color: accent }}>
            — {gift?.senderName}
          </p>
        </div>
      );
    }

    return (
      <div className="animate-pop-in bg-lined-paper relative mx-auto w-full max-w-md rounded-2xl border border-[#D5E3E0] bg-white p-6 text-[#0B2524] shadow-sm">
        <div
          className="absolute -right-2 -top-2 flex h-9 w-9 items-center justify-center rounded-full text-xs text-white shadow-md"
          style={{ backgroundColor: accent }}
        >
          ♥
        </div>
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#4E6765]">
          Letter
        </span>
        <h3 className="mt-2 font-serif text-2xl italic">
          Dear {gift?.recipientName || "You"},
        </h3>
        <p className="mt-4 whitespace-pre-line text-sm leading-[28px] text-[#294442]">
          {gift?.letterBody || "Write something straight from the heart."}
        </p>
        <p className="mt-6 text-right font-serif text-lg italic" style={{ color: accent }}>
          — {gift?.senderName || "Me"}
        </p>
      </div>
    );
  };

  const renderPhotos = () => {
    return (
      <div className="animate-pop-in mx-auto w-full max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs uppercase tracking-wider opacity-75">
            {isCinema
              ? "35mm Film Reel"
              : isEvidence
                ? "Evidence Board"
                : isPatchNotes
                  ? "QA Screenshots"
                  : isArcade
                    ? "Co-Op Captures"
                    : isVinyl
                      ? "Tracklist Sleeves"
                      : "Captured moments"}
          </span>
          <span className="font-mono text-xs opacity-75">{photos.length} photos</span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {photos.map((photo, idx) => (
            <div
              key={`${photo.url}-${idx}`}
              className={`relative p-2.5 pb-4 shadow-md ${
                isCinema
                  ? "rounded-lg border-y-4 border-dashed border-pink-300/60 bg-black/50 text-white"
                  : isArcade
                    ? "rounded-xl border-2 border-emerald-400/50 bg-[#102E22] font-mono text-emerald-100"
                    : isPatchNotes
                      ? "rounded-xl border border-zinc-200 bg-white text-[#1C1917]"
                      : `rounded-2xl border border-[#D5E3E0] bg-white text-[#0B2524] ${
                          idx % 2 === 0 ? "-rotate-2" : "rotate-2"
                        }`
              }`}
            >
              {!isCinema && !isArcade && !isPatchNotes && (
                <div
                  className={`absolute -top-2 left-1/2 -translate-x-1/2 ${
                    isEvidence
                      ? "h-3 w-3 rounded-full bg-rose-600 shadow-xs"
                      : "h-3.5 w-12 bg-[#FDE68A]/85"
                  }`}
                />
              )}
              <img
                src={photo.url}
                alt={photo.caption || "Memory"}
                className="h-36 w-full rounded-lg object-cover"
              />
              <p className="mt-2.5 px-1 font-mono text-xs">
                {isEvidence ? `Exhibit ${idx + 1}: ` : ""}
                {photo.caption || "Us"}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderInteractive = () => {
    if (isThreeTemplate) {
      const promptTitle =
        threeSceneType === "lanterns"
          ? "Release a lantern of gratitude"
          : threeSceneType === "cosmos"
            ? "Send a heartbeat across the miles"
            : threeSceneType === "rain"
              ? "Turn the rain into golden peace"
              : threeSceneType === "heart"
                ? "Send a golden pulse to my heart"
                : threeSceneType === "fireflies"
                  ? "Release a gentle light in the dark"
                  : "Send a quiet birthday wish into the sky";

      return (
        <div className="animate-pop-in mx-auto w-full max-w-md space-y-3 text-center">
          <div className="rounded-2xl border border-white/15 bg-black/45 p-5 backdrop-blur-md">
            <p className="font-mono text-[10px] uppercase tracking-widest text-amber-200">
              Interactive 3D Moment
            </p>
            <h3 className="mt-1.5 font-serif text-xl italic text-white">{promptTitle}</h3>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setThreePulse((p) => p + 1);
                  setThreeActionCount((c) => c + 1);
                  if (threeSceneType === "rain") {
                    setTruceAccepted(true);
                  }
                }}
                className="rounded-full px-5 py-2 text-xs font-semibold text-[#0B1324] shadow-md transition hover:scale-105"
                style={{ backgroundColor: accent }}
              >
                {threeSceneType === "rain" && truceAccepted
                  ? "Peace felt ✦ (Tap again)"
                  : `Tap 3D scene (${threeActionCount} sent)`}
              </button>
            </div>
          </div>

          <div className="grid gap-2 text-left">
            {memoryCards.map((card, idx) => {
              const isOpen = flippedCard === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setFlippedCard(isOpen ? null : idx);
                    setThreePulse((p) => p + 1);
                  }}
                  className="rounded-xl border border-white/15 bg-black/45 p-3.5 text-left text-white backdrop-blur-md transition hover:border-white/35"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">{card.title}</span>
                    <span className="font-mono text-[11px]" style={{ color: accent }}>
                      {isOpen ? "hide" : "read"}
                    </span>
                  </div>
                  {isOpen && (
                    <p className="mt-2 text-xs leading-relaxed text-white/85">
                      {card.caption}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (isWishJar) {
      const currentWish =
        wishJarIdx >= 0 ? memoryCards[wishJarIdx % memoryCards.length] : null;
      return (
        <div className="animate-pop-in mx-auto w-full max-w-md text-center">
          <span className="font-mono text-xs uppercase tracking-wider text-amber-200">
            Interactive Wish Jar
          </span>
          <div className="mt-4 rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setWishJarIdx((i) => i + 1)}
              className="mx-auto flex h-24 w-24 items-center justify-center rounded-b-3xl rounded-t-xl border-2 border-amber-200/70 bg-white/15 transition hover:scale-105"
            >
              <Star className="animate-twinkle h-9 w-9 fill-amber-300 text-amber-300" />
            </button>
            <p className="mt-3 font-mono text-xs text-amber-200">
              Tap the jar to pull a folded wish
            </p>
            {currentWish && (
              <div className="animate-pop-in mt-4 rounded-xl bg-white p-4 text-left text-[#0B2524]">
                <p className="font-mono text-[10px] font-semibold uppercase text-emerald-700">
                  {currentWish.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed">{currentWish.caption}</p>
              </div>
            )}
          </div>
        </div>
      );
    }

    if (isArcade) {
      return (
        <div className="animate-pop-in mx-auto w-full max-w-md rounded-2xl border border-emerald-400/35 bg-[#102E22] p-6 text-center font-mono">
          <p className="text-xs text-emerald-300">BOYFRIEND XP METER</p>
          <p className="mt-1 text-2xl font-bold text-white">
            {xpScore >= 100 ? "MAX LEVEL 100% ★" : `${xpScore}% XP`}
          </p>
          <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-emerald-950">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-300 transition-all duration-300"
              style={{ width: `${Math.min(100, xpScore)}%` }}
            />
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2 text-[11px]">
            {["+20 Hugs", "+20 Patience", "+20 Jokes"].map((boost) => (
              <button
                key={boost}
                type="button"
                onClick={() => setXpScore((s) => Math.min(100, s + 20))}
                className="rounded-xl border border-emerald-400/40 bg-emerald-900/50 py-2 text-emerald-200 hover:bg-emerald-400 hover:text-[#0B1F17]"
              >
                {boost}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (isReceipt) {
      return (
        <div className="animate-pop-in mx-auto w-full max-w-md space-y-3">
          <p className="text-center font-mono text-xs uppercase text-zinc-600">
            Tap coupons to redeem
          </p>
          {memoryCards.map((card, idx) => {
            const used = redeemedCoupons.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                onClick={() =>
                  setRedeemedCoupons((prev) => (used ? prev : [...prev, idx]))
                }
                className="flex w-full items-center justify-between rounded-sm border border-dashed border-zinc-400 bg-white p-4 text-left font-mono shadow-xs"
              >
                <div>
                  <p className="text-xs font-bold text-zinc-900">{card.title}</p>
                  <p className="mt-0.5 text-[11px] text-zinc-600">{card.caption}</p>
                </div>
                <span
                  className={`rounded border px-2 py-0.5 text-[10px] font-bold ${
                    used
                      ? "border-rose-600 text-rose-600"
                      : "border-zinc-800 text-zinc-800"
                  }`}
                >
                  {used ? "REDEEMED ✓" : "REDEEM"}
                </span>
              </button>
            );
          })}
        </div>
      );
    }

    if (isPatchNotes) {
      return (
        <div className="animate-pop-in mx-auto w-full max-w-md rounded-2xl border border-[#A7DFC3] bg-white p-6 text-center font-mono text-[#1C1917]">
          <p className="text-xs text-[#15803D]">FRIENDSHIP DIAGNOSTICS</p>
          <p className="mt-2 text-lg font-bold">
            {diagProgress >= 100 ? "100% Ride-or-Die Verified ✓" : `Status: ${diagProgress}%`}
          </p>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-emerald-100">
            <div
              className="h-full bg-[#15803D] transition-all duration-300"
              style={{ width: `${diagProgress}%` }}
            />
          </div>
          <button
            type="button"
            onClick={() => setDiagProgress(100)}
            className="mt-5 rounded-xl bg-[#15803D] px-5 py-2.5 text-xs font-semibold text-white"
          >
            {diagProgress >= 100 ? "Diagnostics Passed ✓" : "Run Compatibility Check"}
          </button>
        </div>
      );
    }

    if (isNightSky || isBoardingPass) {
      const allLit = starsLit.every(Boolean);
      return (
        <div className="animate-pop-in mx-auto w-full max-w-md rounded-2xl border border-white/20 bg-white/10 p-6 text-center backdrop-blur-md">
          <p className="font-mono text-xs uppercase text-amber-200">
            {allLit ? "Constellation Connected ✨" : "Tap every star to connect your cities"}
          </p>
          <div className="mt-6 flex items-center justify-between px-4">
            {starsLit.map((lit, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() =>
                  setStarsLit((prev) => prev.map((v, i) => (i === idx ? true : v)))
                }
                className="flex flex-col items-center gap-1.5"
              >
                <div
                  className={`h-5 w-5 rounded-full transition ${
                    lit
                      ? "scale-110 bg-amber-300 shadow-[0_0_14px_#FCD34D]"
                      : "bg-white/25 hover:bg-white/50"
                  }`}
                />
                <span className="font-mono text-[9px] text-indigo-200">
                  {idx === 0 ? "YOU" : idx === 3 ? gift?.recipientName : `★${idx}`}
                </span>
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (isCinema) {
      return (
        <div className="animate-pop-in mx-auto w-full max-w-md rounded-2xl border border-pink-300/30 bg-white/10 p-6 text-center backdrop-blur-md">
          <p className="font-mono text-xs uppercase text-pink-200">Standing Ovation</p>
          <h3 className="mt-2 font-serif text-2xl italic text-white">
            {ovationCount >= 5 ? "Encore! 10/10 Classic 💖" : `${ovationCount}/5 Applause`}
          </h3>
          <button
            type="button"
            onClick={() => setOvationCount((c) => Math.min(5, c + 1))}
            className="mt-5 rounded-full bg-pink-500 px-6 py-2.5 text-xs font-semibold text-white hover:bg-pink-400"
          >
            👏 Tap to applaud
          </button>
        </div>
      );
    }

    if (isCongrats) {
      return (
        <div className="animate-pop-in mx-auto w-full max-w-md rounded-2xl border border-[#D5E3E0] bg-white p-6 text-center text-[#0B2524]">
          <p className="font-mono text-xs uppercase text-blue-700">Pop the balloons!</p>
          <div className="mt-5 flex justify-center gap-4">
            {balloonsPopped.map((popped, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() =>
                  setBalloonsPopped((prev) => prev.map((v, i) => (i === idx ? true : v)))
                }
                className="text-3xl transition hover:scale-110"
              >
                {popped ? "🎉" : "🎈"}
              </button>
            ))}
          </div>
          {balloonsPopped.every(Boolean) && (
            <p className="mt-4 font-serif text-xl italic text-blue-700">
              So proud of you, {gift?.recipientName}!
            </p>
          )}
        </div>
      );
    }

    if (gameType === "candles") {
      return (
        <div className="animate-pop-in relative mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-[#D5E3E0] bg-white p-6 text-center text-[#0B2524] shadow-xs">
          {allCandlesOut && (
            <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-around">
              {["🎉", "✨", "💖", "🎊", "✨", "🎈"].map((c, i) => (
                <span
                  key={i}
                  className="animate-confetti text-base"
                  style={{ animationDelay: `${i * 110}ms` }}
                >
                  {c}
                </span>
              ))}
            </div>
          )}
          <h3 className="font-serif text-2xl italic">
            {allCandlesOut ? "Wish locked in! ✨" : "Tap each candle to blow it out"}
          </h3>
          <div className="mt-6 flex flex-col items-center">
            <div className="flex items-end justify-center gap-6">
              {candlesLit.map((lit, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    setCandlesLit((prev) => prev.map((v, i) => (i === idx ? false : v)))
                  }
                  className="group flex flex-col items-center focus:outline-none"
                >
                  <div className="flex h-8 items-center justify-center">
                    {lit ? (
                      <Flame className="animate-flame h-7 w-7 fill-amber-400 text-orange-500 transition group-hover:scale-110" />
                    ) : (
                      <span className="font-mono text-xs text-[#9CA3AF]">💨</span>
                    )}
                  </div>
                  <div
                    className="h-14 w-4 rounded-t-md border border-amber-200"
                    style={{ backgroundColor: idx === 1 ? "#FDE68A" : "#FBCFE8" }}
                  />
                </button>
              ))}
            </div>
            <div className="h-5 w-44 rounded-t-xl bg-[#FFF3D6]" />
            <div className="h-7 w-48 rounded-b-xl bg-[#FFE4EC]" />
          </div>
          {allCandlesOut && (
            <button
              type="button"
              onClick={() => setCandlesLit([true, true, true])}
              className="mt-5 font-mono text-xs text-[#4E6765] underline"
            >
              Relight candles
            </button>
          )}
        </div>
      );
    }

    if (gameType === "apology") {
      return (
        <div className="animate-pop-in relative mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-[#D5E3E0] bg-white p-6 text-center text-[#0B2524] shadow-xs">
          {truceAccepted && (
            <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-around">
              {["💙", "🕊️", "✨", "🍦", "💖"].map((c, i) => (
                <span
                  key={i}
                  className="animate-confetti text-base"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  {c}
                </span>
              ))}
            </div>
          )}
          <Flag className="mx-auto h-8 w-8 text-[#2563EB]" />
          <h3 className="mt-3 font-serif text-2xl italic">
            {truceAccepted
              ? "Truce accepted 💙"
              : madTaps > 0
                ? "Okay, what if I bring ice cream too? 🥺"
                : "Waving the white flag"}
          </h3>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            {!truceAccepted && (
              <button
                type="button"
                onClick={() => setMadTaps((m) => m + 1)}
                className="rounded-full border border-[#D5E3E0] px-4 py-2 text-xs font-medium text-[#4E6765]"
              >
                Still a little mad ({madTaps})
              </button>
            )}
            <button
              type="button"
              onClick={() => setTruceAccepted(true)}
              className="rounded-full px-5 py-2.5 text-sm font-medium text-white transition"
              style={{ backgroundColor: truceAccepted ? "#16A34A" : "#2563EB" }}
            >
              {truceAccepted ? "Truce called ✓" : "Okay, truce 💙"}
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="animate-pop-in mx-auto w-full max-w-md space-y-3 text-center">
        <h3 className="font-serif text-2xl italic">Little notes to flip open</h3>
        {gameType === "hearts" && (
          <button
            type="button"
            onClick={() => setHeartsCollected((h) => Math.min(5, h + 1))}
            className="inline-flex items-center gap-2 rounded-full bg-[#FEF3C7] px-4 py-2 text-xs font-medium text-[#92400E]"
          >
            <Heart className="h-4 w-4 fill-[#D98A16] text-[#D98A16]" />
            <span>
              {heartsCollected >= 5
                ? "5/5 hearts sent back! 💖"
                : `Tap to send love (${heartsCollected}/5)`}
            </span>
          </button>
        )}
        <div className="grid gap-2.5 text-left text-[#0B2524]">
          {memoryCards.map((card, idx) => {
            const isOpen = flippedCard === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setFlippedCard(isOpen ? null : idx)}
                className="rounded-xl border border-[#D5E3E0] bg-white p-3.5 text-left shadow-xs transition hover:border-[#94C4BA]"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{card.title}</span>
                  <span className="font-mono text-[11px]" style={{ color: accent }}>
                    {isOpen ? "hide" : "tap"}
                  </span>
                </div>
                {isOpen && (
                  <p className="mt-2 text-xs leading-relaxed text-[#4E6765]">
                    {card.caption}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden rounded-[2rem] border shadow-xl transition-colors ${
        compact ? "h-[600px]" : "min-h-[640px]"
      } ${getShellClasses()}`}
    >
      {isThreeTemplate && (
        <ThreeGiftScene
          sceneType={threeSceneType}
          warmed={truceAccepted}
          pulseSignal={threePulse}
          className="absolute inset-0 z-0 h-full w-full"
        />
      )}

      {/* Top Bar */}
      <div
        className={`relative z-10 flex items-center justify-between border-b px-5 py-3.5 ${
          isDarkTheme ? "border-white/10 bg-black/35 backdrop-blur-md" : "border-[#D5E3E0]/80"
        }`}
        style={isDarkTheme ? undefined : { backgroundColor: themeBg }}
      >
        <div>
          <span className="font-mono text-[10px] uppercase tracking-wider opacity-75">
            {gift?.occasion || "Digital Gift"}
          </span>
          <p className="text-sm font-semibold">For {gift?.recipientName || "You"}</p>
        </div>

        {gift?.musicEnabled !== false && (
          <button
            type="button"
            onClick={toggleMusic}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium shadow-xs transition ${
              isDarkTheme
                ? "bg-white/10 text-white hover:bg-white/20"
                : "bg-white/90 text-[#0B2524] hover:bg-white"
            }`}
          >
            {playingMusic ? (
              <>
                <Disc3 className="animate-spin-slow h-3.5 w-3.5" style={{ color: accent }} />
                <Pause className="h-3 w-3" />
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" style={{ color: accent }} />
                <Music className="h-3 w-3 opacity-70" />
              </>
            )}
            <span className="max-w-[110px] truncate">
              {playingMusic ? "Playing" : gift?.songTitle || "Play song"}
            </span>
          </button>
        )}
      </div>

      {/* Main Story Stage */}
      <div className="relative z-10 flex flex-1 flex-col justify-center overflow-y-auto px-6 py-6">
        {page === 0 && renderCover()}
        {page === 1 && renderLetter()}
        {page === 2 && renderPhotos()}
        {page === 3 && renderInteractive()}

        {page === 4 && (
          <div key="p4" className="animate-pop-in mx-auto w-full max-w-md text-center">
            <div
              className="mx-auto inline-flex items-center gap-1 rounded-full px-3.5 py-1 font-mono text-xs"
              style={{ backgroundColor: themeBg, color: accent }}
            >
              <Check className="h-3.5 w-3.5" />
              <span>Yours forever</span>
            </div>
            <h3 className="mt-3 font-serif text-3xl italic">
              Made with love by {gift?.senderName || "Me"}.
            </h3>
            <p className="mt-2 text-xs opacity-75">
              Bookmark this link—it never expires.
            </p>

            {allowReaction ? (
              reactionSent ? (
                <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                  Reaction sent to {gift?.senderName}! 💖
                </div>
              ) : (
                <form
                  onSubmit={handleReactionSubmit}
                  className="mt-6 rounded-2xl border border-[#D5E3E0] bg-white p-4 text-left text-[#0B2524] shadow-xs"
                >
                  <p className="text-xs font-semibold">Send a reaction back</p>
                  <div className="mt-2.5 flex gap-2">
                    {["❤️", "😭", "🥺", "✨", "🙌"].map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => setReactionEmoji(emoji)}
                        className={`rounded-xl px-2.5 py-1.5 text-lg transition ${
                          reactionEmoji === emoji
                            ? "bg-[#FEF3C7] ring-2 ring-[#D98A16]"
                            : "bg-[#F4F8F7] hover:bg-[#EAF4F1]"
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={2}
                    value={reactionMsg}
                    onChange={(e) => setReactionMsg(e.target.value)}
                    placeholder="Write a quick reply..."
                    className="mt-3 w-full rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-3 py-2 text-xs focus:border-[#064E4B] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sendingReaction}
                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#064E4B] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#08635F] disabled:opacity-60"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{sendingReaction ? "Sending..." : "Send reaction"}</span>
                  </button>
                </form>
              )
            ) : (
              <div
                className={`mt-6 rounded-2xl border border-dashed p-4 text-xs ${
                  isDarkTheme
                    ? "border-white/25 bg-white/5 text-white/80"
                    : "border-[#C6DBD6] bg-white/80 text-[#4E6765]"
                }`}
              >
                Recipients can reply with an emoji &amp; sweet note right here once published.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Stepper */}
      <div
        className={`relative z-10 flex items-center justify-between border-t px-5 py-3 ${
          isDarkTheme
            ? "border-white/10 bg-black/40 text-white backdrop-blur-md"
            : "border-[#D5E3E0]/80 bg-white/85 text-[#0B2524]"
        }`}
      >
        <button
          type="button"
          onClick={() => setPage((p) => Math.max(0, p - 1))}
          disabled={page === 0}
          className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition hover:bg-black/5 disabled:opacity-35"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-1.5">
          {Array.from({ length: totalPages }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setPage(idx)}
              aria-label={`Go to page ${idx + 1}`}
              className="h-2 rounded-full transition-all"
              style={{
                width: page === idx ? "20px" : "8px",
                backgroundColor: page === idx ? accent : "#C6DBD6",
              }}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
          disabled={page === totalPages - 1}
          className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition hover:bg-black/5 disabled:opacity-35"
        >
          <span>Next</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
