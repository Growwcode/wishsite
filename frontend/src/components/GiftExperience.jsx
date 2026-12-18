import {
  ChevronLeft,
  ChevronRight,
  Disc3,
  Flame,
  Flag,
  Heart,
  Music,
  Pause,
  Plane,
  Play,
  Send,
  Sparkles,
  Terminal,
} from "lucide-react";
import { useEffect, useState } from "react";
import { startAmbientMusic, stopAmbientMusic } from "../lib/audio";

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
  const [flippedCard, setFlippedCard] = useState(null);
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

  const accent = gift?.accentColor || "#E14B65";
  const themeBg = gift?.themeColor || "#FFF1F2";
  const style = gift?.previewStyle || "birthday";
  const gameType = gift?.interactiveGameType || "hearts";
  const isDarkTheme = style === "chat";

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

  const allCandlesOut = candlesLit.every((c) => !c);

  const renderCoverEmblem = () => {
    if (style === "birthday") {
      return (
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
      );
    }
    if (style === "patchnotes") {
      return (
        <div
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl shadow-sm"
          style={{ backgroundColor: themeBg }}
        >
          <Terminal className="h-7 w-7" style={{ color: accent }} />
        </div>
      );
    }
    if (style === "chat") {
      return (
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 shadow-sm">
          <Plane className="h-7 w-7 text-pink-300" />
        </div>
      );
    }
    return (
      <div
        className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl shadow-sm"
        style={{ backgroundColor: themeBg }}
      >
        <Sparkles className="h-7 w-7" style={{ color: accent }} />
      </div>
    );
  };

  return (
    <div
      className={`flex flex-col justify-between overflow-hidden rounded-[2rem] border shadow-xl transition-colors ${
        compact ? "h-[600px]" : "min-h-[640px]"
      } ${
        isDarkTheme
          ? "border-[#2D254D] bg-[#161326] text-white"
          : "bg-dot-paper border-[#E5DDD3] bg-[#FBF8F3] text-[#1C1917]"
      }`}
    >
      {/* Top Bar */}
      <div
        className={`flex items-center justify-between border-b px-5 py-3.5 ${
          isDarkTheme ? "border-white/10 bg-[#1F1A36]" : "border-[#E7DFD5]/70"
        }`}
        style={isDarkTheme ? undefined : { backgroundColor: themeBg }}
      >
        <div>
          <span
            className={`font-mono text-[10px] uppercase tracking-wider ${
              isDarkTheme ? "text-indigo-200" : "text-[#6B625B]"
            }`}
          >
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
                : "bg-white/90 text-[#1C1917] hover:bg-white"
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
      <div className="flex flex-1 flex-col justify-center overflow-y-auto px-6 py-6">
        {page === 0 && (
          <div key="p0" className="animate-pop-in mx-auto max-w-sm text-center">
            {renderCoverEmblem()}
            <p
              className={`mt-5 font-mono text-xs uppercase tracking-widest ${
                isDarkTheme ? "text-indigo-200" : "text-[#6B625B]"
              }`}
            >
              A little gift page for
            </p>
            <h2 className="mt-1 font-serif text-4xl italic">
              {gift?.recipientName || "You"}
            </h2>
            <p
              className={`mt-3 text-base font-medium ${
                isDarkTheme ? "text-slate-200" : "text-[#443D38]"
              }`}
            >
              {gift?.headline || "Made just for you"}
            </p>
            <p
              className={`mt-5 font-mono text-xs ${
                isDarkTheme ? "text-indigo-300" : "text-[#6B625B]"
              }`}
            >
              From {gift?.senderName || "Someone who cares"}
            </p>
            <button
              type="button"
              onClick={() => setPage(1)}
              className="mt-7 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:opacity-90"
              style={{ backgroundColor: accent }}
            >
              <span>Open your gift</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {page === 1 && (
          <div key="p1" className="animate-pop-in mx-auto w-full max-w-md">
            {style === "chat" ? (
              <div className="space-y-3 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-xs">
                <div className="flex items-center justify-between border-b border-white/10 pb-2 font-mono text-[11px] text-indigo-200">
                  <span>{gift?.senderName} · online ●</span>
                  <span>2:07 am</span>
                </div>
                <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-white/15 p-3.5 text-sm leading-relaxed text-slate-100">
                  <p className="mb-1 font-serif italic text-pink-200">
                    Hey {gift?.recipientName},
                  </p>
                  <p className="whitespace-pre-line">{gift?.letterBody}</p>
                </div>
                <p className="text-right font-mono text-[11px] text-indigo-300">
                  Read with love ♥
                </p>
              </div>
            ) : style === "patchnotes" ? (
              <div className="overflow-hidden rounded-2xl border border-[#A7DFC3] bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#F3FAF6] px-4 py-2.5">
                  <div className="flex gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  </div>
                  <span className="font-mono text-[11px] text-[#15803D]">
                    release_notes.md
                  </span>
                </div>
                <div className="p-5 font-mono text-xs leading-relaxed text-[#1F2937]">
                  <p className="font-semibold text-[#115E3B]">
                    ## Dear {gift?.recipientName},
                  </p>
                  <p className="mt-3 whitespace-pre-line">{gift?.letterBody}</p>
                  <p className="mt-4 text-right text-[#15803D]">
                    — Shipped by {gift?.senderName}
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-lined-paper relative rounded-2xl border border-[#EAE1D6] bg-white p-6 shadow-sm">
                <div
                  className="absolute -right-2 -top-2 flex h-9 w-9 items-center justify-center rounded-full text-xs text-white shadow-md"
                  style={{ backgroundColor: accent }}
                >
                  ♥
                </div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#6B625B]">
                  Letter
                </span>
                <h3 className="mt-2 font-serif text-2xl italic text-[#1C1917]">
                  Dear {gift?.recipientName || "You"},
                </h3>
                <p className="mt-4 whitespace-pre-line text-sm leading-[28px] text-[#3F3A36]">
                  {gift?.letterBody || "Write something straight from the heart."}
                </p>
                <p className="mt-6 text-right font-serif text-lg italic" style={{ color: accent }}>
                  — {gift?.senderName || "Me"}
                </p>
              </div>
            )}
          </div>
        )}

        {page === 2 && (
          <div key="p2" className="animate-pop-in mx-auto w-full max-w-md space-y-4">
            <div className="flex items-center justify-between">
              <span
                className={`font-mono text-xs uppercase tracking-wider ${
                  isDarkTheme ? "text-indigo-200" : "text-[#6B625B]"
                }`}
              >
                Captured moments
              </span>
              <span
                className={`font-mono text-xs ${
                  isDarkTheme ? "text-indigo-200" : "text-[#6B625B]"
                }`}
              >
                {photos.length} photos
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {photos.map((photo, idx) => (
                <div
                  key={`${photo.url}-${idx}`}
                  className={`relative rounded-2xl border border-[#E7DFD5] bg-white p-2.5 pb-4 text-[#1C1917] shadow-md ${
                    idx % 2 === 0 ? "-rotate-2" : "rotate-2"
                  }`}
                >
                  <div className="absolute -top-2 left-1/2 h-3.5 w-12 -translate-x-1/2 bg-[#FDE68A]/85" />
                  <img
                    src={photo.url}
                    alt={photo.caption || "Memory"}
                    className="h-36 w-full rounded-xl object-cover"
                  />
                  <p className="mt-2.5 px-1 font-mono text-xs text-[#4B443E]">
                    {photo.caption || "Us"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {page === 3 && (
          <div key="p3" className="animate-pop-in mx-auto w-full max-w-md text-center">
            <span
              className={`font-mono text-xs uppercase tracking-wider ${
                isDarkTheme ? "text-indigo-200" : "text-[#6B625B]"
              }`}
            >
              Interactive moment
            </span>

            {gameType === "candles" && (
              <div className="relative mt-4 overflow-hidden rounded-2xl border border-[#EAE1D6] bg-white p-6 text-[#1C1917] shadow-xs">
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
                    className="mt-5 font-mono text-xs text-[#6B625B] underline"
                  >
                    Relight candles
                  </button>
                )}
              </div>
            )}

            {gameType === "apology" && (
              <div className="relative mt-4 overflow-hidden rounded-2xl border border-[#EAE1D6] bg-white p-6 text-[#1C1917] shadow-xs">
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
                  {truceAccepted ? "Truce accepted 💙" : "Waving the white flag"}
                </h3>
                <p className="mt-2 text-xs text-[#6B625B]">
                  {truceAccepted
                    ? "Thank you for giving me a chance to make it right."
                    : "Tap below whenever you're ready for an ice cream truce."}
                </p>
                <button
                  type="button"
                  onClick={() => setTruceAccepted(true)}
                  className="mt-5 rounded-full px-5 py-2.5 text-sm font-medium text-white transition"
                  style={{ backgroundColor: truceAccepted ? "#16A34A" : "#2563EB" }}
                >
                  {truceAccepted ? "Truce called ✓" : "Accept peace offering"}
                </button>
              </div>
            )}

            {(gameType === "hearts" || gameType === "reasons") && (
              <div className="mt-4 space-y-3">
                <h3 className="font-serif text-2xl italic">Little notes to flip open</h3>
                {gameType === "hearts" && (
                  <button
                    type="button"
                    onClick={() => setHeartsCollected((h) => Math.min(5, h + 1))}
                    className="inline-flex items-center gap-2 rounded-full bg-[#FFE8EE] px-4 py-2 text-xs font-medium text-[#9D174D]"
                  >
                    <Heart className="h-4 w-4 fill-[#E14B65] text-[#E14B65]" />
                    <span>
                      {heartsCollected >= 5
                        ? "5/5 hearts sent back! 💖"
                        : `Tap to send love (${heartsCollected}/5)`}
                    </span>
                  </button>
                )}
                <div className="grid gap-2.5 text-left text-[#1C1917]">
                  {memoryCards.map((card, idx) => {
                    const isOpen = flippedCard === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setFlippedCard(isOpen ? null : idx)}
                        className="rounded-xl border border-[#E7DFD5] bg-white p-3.5 text-left shadow-xs transition hover:border-[#D6C8B8]"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-semibold">{card.title}</span>
                          <span className="font-mono text-[11px]" style={{ color: accent }}>
                            {isOpen ? "hide" : "tap"}
                          </span>
                        </div>
                        {isOpen && (
                          <p className="mt-2 text-xs leading-relaxed text-[#4B443E]">
                            {card.caption}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {page === 4 && (
          <div key="p4" className="animate-pop-in mx-auto w-full max-w-md text-center">
            <div
              className="mx-auto inline-flex rounded-full px-3.5 py-1 font-mono text-xs"
              style={{ backgroundColor: themeBg, color: accent }}
            >
              Yours forever
            </div>
            <h3 className="mt-3 font-serif text-3xl italic">
              Made with love by {gift?.senderName || "Me"}.
            </h3>
            <p
              className={`mt-2 text-xs ${
                isDarkTheme ? "text-indigo-200" : "text-[#6B625B]"
              }`}
            >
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
                  className="mt-6 rounded-2xl border border-[#E7DFD5] bg-white p-4 text-left text-[#1C1917] shadow-xs"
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
                            ? "bg-[#FFE8EE] ring-2 ring-[#E14B65]"
                            : "bg-[#F8F5F0] hover:bg-[#EFEAE2]"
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
                    className="mt-3 w-full rounded-xl border border-[#E7DFD5] bg-[#FBF8F3] px-3 py-2 text-xs focus:border-[#1C1917] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sendingReaction}
                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#1C1917] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#332E2A] disabled:opacity-60"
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
                    ? "border-white/20 bg-white/5 text-indigo-200"
                    : "border-[#D6C8B8] bg-white/70 text-[#6B625B]"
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
        className={`flex items-center justify-between border-t px-5 py-3 ${
          isDarkTheme
            ? "border-white/10 bg-[#1F1A36] text-white"
            : "border-[#E7DFD5]/70 bg-white/80 text-[#1C1917]"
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
                backgroundColor: page === idx ? accent : "#D6C8B8",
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
