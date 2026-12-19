import {
  Award,
  Box,
  Camera,
  Check,
  Coffee,
  Disc3,
  Film,
  Gamepad2,
  Heart,
  Moon,
  Plane,
  Sparkles,
  Stamp,
  Star,
  Sun,
} from "lucide-react";
import { useState } from "react";
import ThreeGiftScene from "./ThreeGiftScene";

const THREE_CARD_META = {
  "three-lanterns": {
    scene: "lanterns",
    bg: "from-[#0D1321] via-[#172033] to-[#262018]",
    badge: "3D Lanterns",
    titleColor: "text-amber-200",
    quote: "“Everything good in me started with your quiet sacrifices.”",
    hint: "Hover for live 3D lanterns",
  },
  "three-cosmos": {
    scene: "cosmos",
    bg: "from-[#06091A] via-[#11193D] to-[#24164A]",
    badge: "3D Cosmos",
    titleColor: "text-pink-200",
    quote: "“I miss being bored in the same room as you.”",
    hint: "Hover for live 3D planet",
  },
  "three-rain": {
    scene: "rain",
    bg: "from-[#0B1324] via-[#13203B] to-[#1E293B]",
    badge: "3D Rain & Peace",
    titleColor: "text-sky-200",
    quote: "“Winning an argument with you is the loneliest thing.”",
    hint: "Hover for live 3D rain",
  },
  "three-heart": {
    scene: "heart",
    bg: "from-[#1A0812] via-[#2E0D1D] to-[#190912]",
    badge: "3D Crystal Heart",
    titleColor: "text-rose-200",
    quote: "“You taught me what feeling safe actually feels like.”",
    hint: "Hover for live 3D heart",
  },
  "three-fireflies": {
    scene: "fireflies",
    bg: "from-[#041A17] via-[#072B24] to-[#0B3B31]",
    badge: "3D Fireflies",
    titleColor: "text-emerald-200",
    quote: "“You don’t have to be strong when you’re with me.”",
    hint: "Hover for live 3D fireflies",
  },
  "three-wishorbs": {
    scene: "wishorbs",
    bg: "from-[#171108] via-[#261B0B] to-[#1C140A]",
    badge: "3D Golden Orbs",
    titleColor: "text-amber-200",
    quote: "“Before you blow the candles, look how far you came.”",
    hint: "Hover for live 3D halo",
  },
  "three-room-apology": {
    scene: "rain",
    bg: "from-[#091022] via-[#131E38] to-[#1E1B2E]",
    badge: "3D Door · Apology",
    plaque: "RAINY NIGHT TRUCE",
    doorColor: "bg-[#4A2512] border-amber-400/50",
    titleColor: "text-amber-200",
    quote: "Knock 2× → Candlelit Rain Room",
    chip: "“I'm really sorry 🥺” + Polaroids",
    hint: "Hover for live 3D rain · Tap to try",
  },
  "three-room-birthday": {
    scene: "wishorbs",
    bg: "from-[#091E1C] via-[#10322E] to-[#261A0A]",
    badge: "Flagship 3D · 11 Steps",
    plaque: "SPECIAL DAY",
    doorColor: "bg-[#064E4B] border-amber-300/60",
    titleColor: "text-amber-200",
    quote: "Knock 2× → Walk Inside → Cake & Box",
    chip: "Interactive 3D Room + Confetti",
    hint: "Hover for 3D party lights · Tap to try",
  },
  "three-room-anniversary": {
    scene: "heart",
    bg: "from-[#060919] via-[#131F3D] to-[#1A1025]",
    badge: "3D Dock · Sky Lanterns",
    plaque: "MOONLIT LAKE",
    doorColor: "bg-[#1E293B] border-amber-300/50",
    titleColor: "text-amber-200",
    quote: "Ignite Lantern → Float Above Lake",
    chip: "5 Flames + Floating Wishes",
    hint: "Hover for 3D night lake · Tap to try",
  },
  "three-room-midnight": {
    scene: "cosmos",
    bg: "from-[#060818] via-[#111938] to-[#0E1326]",
    badge: "3D City Windows · Plane",
    plaque: "MILES APART",
    doorColor: "bg-[#0F172A] border-amber-300/55",
    titleColor: "text-sky-200",
    quote: "Fold Plane → Fly Between Windows",
    chip: "2 Cities + Secret Package",
    hint: "Hover for 3D night skyline · Tap to try",
  },
  "three-room-train": {
    scene: "lanterns",
    bg: "from-[#09111E] via-[#172536] to-[#1D150D]",
    badge: "3D Sleeper Express",
    plaque: "BOARDING PASS · 07",
    doorColor: "bg-[#4A2715] border-amber-300/55",
    titleColor: "text-amber-200",
    quote: "Board Train → City Lights Window",
    chip: "Night Cabin + Keepsake Case",
    hint: "Hover for 3D cabin glow · Tap to try",
  },
  "three-room-vinyl": {
    scene: "fireflies",
    bg: "from-[#140D09] via-[#26160E] to-[#1A130E]",
    badge: "3D Vinyl Turntable",
    plaque: "SIDE A · ON AIR",
    doorColor: "bg-[#3F2213] border-orange-300/55",
    titleColor: "text-orange-200",
    quote: "Drop Needle → Spin Memory Vinyl",
    chip: "3 Tracks + Hidden Track Lock",
    hint: "Hover for 3D soundstage · Tap to try",
  },
};

function ThreeCardPreview({ style, recipient, headline }) {
  const [hovered, setHovered] = useState(false);
  const meta = THREE_CARD_META[style];
  const isRoom = style.startsWith("three-room-");

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-b ${meta.bg} p-4 text-white`}
    >
      {hovered ? (
        <ThreeGiftScene
          sceneType={meta.scene}
          className="pointer-events-none absolute inset-0 h-full w-full opacity-90"
        />
      ) : (
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300/15 blur-2xl" />
      )}

      <div className="relative z-10 flex items-center justify-between font-mono text-[10px]">
        <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/50 px-2.5 py-0.5 text-amber-200 backdrop-blur-xs">
          <Box className="h-3 w-3" /> {meta.badge}
        </span>
        <span className="text-white/75">For {recipient}</span>
      </div>

      {isRoom ? (
        <div className="relative z-10 my-auto flex items-center justify-center gap-2.5 px-0.5 sm:gap-3.5 sm:px-1">
          {/* Miniature 3D Architectural Door / Window Silhouette */}
          <div
            className={`relative flex h-32 w-20 shrink-0 flex-col items-center justify-between rounded-t-xl border-2 p-1.5 shadow-2xl transition-transform duration-300 sm:h-36 sm:w-24 sm:p-2 ${meta.doorColor} ${
              hovered ? "-rotate-y-12 scale-105" : ""
            }`}
          >
            <div className="w-full rounded border border-amber-300/60 bg-black/75 px-1 py-1 text-center">
              <p className="truncate font-mono text-[6px] tracking-wider text-amber-200">
                {meta.plaque}
              </p>
              <p className="truncate font-serif text-[10px] italic text-white">
                For {recipient}
              </p>
            </div>

            {style === "three-room-vinyl" ? (
              <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-zinc-700 bg-zinc-950 shadow-inner">
                <div className="h-4 w-4 rounded-full bg-amber-400" />
              </div>
            ) : style === "three-room-train" ? (
              <div className="h-11 w-14 overflow-hidden rounded-t-lg border border-amber-300/50 bg-[#040915] p-1">
                <div className="mt-2 h-0.5 w-8 rounded-full bg-amber-300/80" />
                <div className="mt-2 ml-3 h-0.5 w-6 rounded-full bg-sky-300/70" />
              </div>
            ) : style === "three-room-birthday" ? (
              <div className="flex flex-col items-center">
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-1 rounded-full bg-amber-300" />
                  <span className="h-2.5 w-1 rounded-full bg-rose-300" />
                  <span className="h-2.5 w-1 rounded-full bg-amber-300" />
                </div>
                <div className="mt-0.5 h-3 w-10 rounded-t bg-pink-400" />
                <div className="h-4 w-14 rounded-b bg-amber-100" />
              </div>
            ) : style === "three-room-anniversary" ? (
              <div className="flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
                <Heart className="h-5 w-5 fill-rose-400 text-rose-300" />
                <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
              </div>
            ) : style === "three-room-midnight" ? (
              <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-amber-300 bg-rose-600 shadow-lg">
                <Sparkles className="h-4 w-4 text-amber-100" />
              </div>
            ) : (
              <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-amber-300/80 bg-amber-400/15">
                <div className="h-1.5 w-1.5 rounded-full bg-amber-300" />
              </div>
            )}

            <div className="h-1 w-16 rounded-full bg-amber-200/80 blur-[1px]" />
          </div>

          <div className="min-w-0 flex-1 space-y-1.5 text-left">
            <p className={`font-serif text-base italic leading-snug ${meta.titleColor}`}>
              {meta.quote}
            </p>
            <p className="line-clamp-2 text-[11px] leading-snug text-white/80">
              {headline}
            </p>
            <span className="inline-block rounded-lg border border-white/15 bg-black/45 px-2 py-1 font-mono text-[9px] text-amber-100">
              {meta.chip}
            </span>
          </div>
        </div>
      ) : (
        <div className="relative z-10 my-auto rounded-2xl border border-white/15 bg-black/35 p-4 text-center backdrop-blur-xs">
          <p className={`font-serif text-lg italic leading-snug ${meta.titleColor}`}>
            {meta.quote}
          </p>
          <p className="mt-2 line-clamp-2 text-[11px] text-white/75">{headline}</p>
        </div>
      )}

      <div className="relative z-10 flex items-center justify-between font-mono text-[10px] text-white/75">
        <span>{hovered ? "3D WebGL active ✦" : meta.hint}</span>
        <span>Three.js 3D</span>
      </div>
    </div>
  );
}

function BarcodeSvg({ dark = false }) {
  const widths = [2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 2, 2, 1];
  let x = 0;
  return (
    <svg viewBox="0 0 80 18" className="h-4 w-20" aria-hidden="true">
      {widths.map((w, i) => {
        const rect = (
          <rect
            key={i}
            x={x}
            y={0}
            width={w}
            height={18}
            fill={dark ? "#E5E7EB" : "#1C1917"}
            opacity={i % 2 === 0 ? 0.85 : 0.25}
          />
        );
        x += w + 1.8;
        return rect;
      })}
    </svg>
  );
}

function EqBars({ color = "#E14B65" }) {
  return (
    <div className="flex h-3.5 items-end gap-0.5">
      <span className="animate-eq-1 h-full w-0.5 rounded-full" style={{ backgroundColor: color }} />
      <span className="animate-eq-2 h-full w-0.5 rounded-full" style={{ backgroundColor: color }} />
      <span className="animate-eq-3 h-full w-0.5 rounded-full" style={{ backgroundColor: color }} />
      <span className="animate-eq-4 h-full w-0.5 rounded-full" style={{ backgroundColor: color }} />
    </div>
  );
}

export default function TemplatePreviewVisual({ template }) {
  const slug = template?.slug || "";
  const style = template?.previewStyle || "birthday";
  const recipient = template?.defaultContent?.recipientName || "Maya";
  const photos = template?.defaultContent?.photos || [];
  const p1 = photos[0]?.url;
  const p2 = photos[1]?.url || p1;

  if (THREE_CARD_META[style]) {
    return (
      <ThreeCardPreview
        style={style}
        recipient={recipient}
        headline={template?.defaultContent?.headline || template?.tagline}
      />
    );
  }

  // 1. Wish Jar (Glowing Star Jar)
  if (slug === "wish-jar") {
    return (
      <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-b from-[#0E2219] via-[#143325] to-[#1D4734] p-5 text-white">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300/15 blur-2xl" />
        <div className="flex items-center justify-between font-mono text-[10px] text-emerald-200/90">
          <span>WISH JAR · 365 NOTES</span>
          <span className="animate-twinkle text-amber-300">✦</span>
        </div>

        <div className="relative mx-auto flex flex-col items-center transition duration-500 group-hover:scale-105">
          <div className="h-3 w-16 rounded-t-md border border-amber-200/40 bg-gradient-to-r from-amber-700/80 via-amber-500/80 to-amber-700/80" />
          <div className="relative flex h-28 w-28 flex-wrap items-center justify-center gap-2 rounded-b-[2rem] rounded-t-2xl border border-white/30 bg-white/10 p-3 shadow-[0_0_30px_rgba(251,191,36,0.2)] backdrop-blur-md">
            <span className="animate-twinkle text-base text-amber-300">★</span>
            <span className="rotate-12 text-sm text-rose-300">✦</span>
            <span className="animate-twinkle text-lg text-yellow-200">★</span>
            <span className="-rotate-12 text-sm text-emerald-300">✦</span>
            <span className="text-base text-amber-200">★</span>
            <span className="animate-twinkle text-xs text-pink-200">✦</span>
          </div>
        </div>

        <div className="text-center">
          <p className="font-serif text-lg italic text-amber-100">
            365 wishes folded for {recipient}
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-emerald-200/80">
            Tap a star inside to unroll a wish
          </p>
        </div>
      </div>
    );
  }

  // 2. Our Timeline (Interactive Milestone Ribbon)
  if (slug === "our-timeline") {
    return (
      <div className="bg-dot-paper relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#FFF0F3] via-[#FFE4EA] to-[#FFD6E0] p-5 text-[#1C1917]">
        <div className="flex items-center justify-between font-mono text-[10px] text-[#9F1239]">
          <span>OUR TIMELINE</span>
          <span className="rounded-full bg-white/90 px-2 py-0.5 shadow-2xs">3 chapters</span>
        </div>

        <div className="relative my-auto space-y-2.5 pl-6">
          <div className="absolute bottom-2 left-2.5 top-2 w-0.5 bg-gradient-to-b from-[#FB7185] to-[#E11D48]" />
          {[
            ["OCT 14", "First 4-hour coffee", "☕"],
            ["YEAR 02", "Monsoon roadtrip", "🌧️"],
            ["TODAY", `Still choosing ${recipient}`, "💖"],
          ].map(([date, text, icon], idx) => (
            <div
              key={date}
              className="relative flex items-center justify-between rounded-xl border border-white bg-white/95 px-3 py-2 shadow-sm transition duration-300 group-hover:translate-x-1"
              style={{ transitionDelay: `${idx * 40}ms` }}
            >
              <span className="absolute -left-[19px] top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border-2 border-white bg-[#E11D48] shadow-xs" />
              <div>
                <span className="font-mono text-[9px] font-semibold text-[#BE123C]">{date}</span>
                <p className="text-xs font-medium text-[#1C1917]">{text}</p>
              </div>
              <span className="text-sm">{icon}</span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-[#9F1239]">
          <span>Includes photo milestones</span>
          <EqBars color="#E11D48" />
        </div>
      </div>
    );
  }

  // 3. Vinyl Side B (Glossy Slide-Out LP Record)
  if (slug === "vinyl-memories") {
    return (
      <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-[#141210] p-5 text-white">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-amber-500/15 blur-2xl" />
        <div className="flex items-center justify-between font-mono text-[10px] text-amber-300">
          <span>LP EDITION · 33 RPM</span>
          <EqBars color="#FBBF24" />
        </div>

        {/* Album Sleeve + Slide-Out Vinyl */}
        <div className="relative my-auto flex items-center justify-center pr-10">
          {/* Vinyl Disc sliding out on hover */}
          <div className="animate-spin-slow relative -mr-14 ml-16 flex h-32 w-32 items-center justify-center rounded-full border border-zinc-700 bg-[radial-gradient(circle,#27272a_18%,#09090b_20%,#18181b_45%,#09090b_47%,#18181b_72%,#09090b_100%)] shadow-2xl transition-transform duration-500 group-hover:translate-x-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-orange-500 font-mono text-[9px] font-bold text-[#1C1917]">
              SIDE B
            </div>
          </div>

          {/* Textured Album Cover */}
          <div className="absolute left-2 z-10 flex h-32 w-32 flex-col justify-between rounded-xl border border-amber-200/20 bg-gradient-to-br from-[#2C251E] to-[#1B1612] p-3 shadow-2xl">
            <span className="font-mono text-[8px] uppercase tracking-widest text-amber-300/80">
              Soundtrack
            </span>
            <div>
              <p className="font-serif text-base italic leading-tight text-amber-100">
                {recipient} &amp; Me
              </p>
              <p className="mt-1 font-mono text-[8px] text-zinc-400">08 Tracks · Liner notes</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-amber-200/80">
          <span>Plays your song on open</span>
          <span>♪</span>
        </div>
      </div>
    );
  }

  // 4. Sealed Postcard (Vintage Airmail Envelope)
  if (slug === "secret-envelope") {
    return (
      <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-[#F5EAD8] p-5 text-[#1C1917]">
        {/* Airmail Striped Border */}
        <div
          className="h-1.5 w-full rounded-full opacity-80"
          style={{
            backgroundImage:
              "repeating-linear-gradient(45deg, #B91C1C, #B91C1C 10px, #FFFFFF 10px, #FFFFFF 20px, #1D4ED8 20px, #1D4ED8 30px, #FFFFFF 30px, #FFFFFF 40px)",
          }}
        />

        <div className="relative my-auto rounded-2xl border border-[#DFCBB0] bg-[#FFFDF8] p-4 shadow-md transition duration-300 group-hover:-translate-y-1">
          <div className="flex items-start justify-between">
            <div>
              <span className="font-mono text-[9px] uppercase tracking-widest text-[#991B1B]">
                Par Avion · Special Delivery
              </span>
              <p className="mt-1 font-serif text-xl italic text-[#1C1917]">
                Dearest {recipient},
              </p>
            </div>
            <div className="flex h-10 w-8 flex-col items-center justify-center border-2 border-dashed border-[#B91C1C] bg-[#FEF2F2]">
              <Stamp className="h-4 w-4 text-[#B91C1C]" />
            </div>
          </div>

          <p className="bg-lined-paper mt-2 pb-1 text-xs leading-[26px] text-[#443D38]">
            If I folded every quiet thought about you into paper, my whole desk would overflow.
          </p>

          <div className="mt-2 flex items-center justify-between font-mono text-[9px] text-[#991B1B]">
            <span>POSTMARK: ALWAYS</span>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#B91C1C] text-white shadow-xs">
              ♥
            </span>
          </div>
        </div>

        <span className="font-mono text-[10px] text-[#7F1D1D]">
          Tap wax seal to break open →
        </span>
      </div>
    );
  }

  // 5. Pocket Sunshine (Radiant Sunlit Note)
  if (slug === "sunflower-note") {
    return (
      <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#FEF08A] via-[#FDE047] to-[#FACC15] p-5 text-[#713F12]">
        <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/40 blur-xl" />
        <div className="flex items-center justify-between font-mono text-[10px]">
          <span className="rounded-full bg-white/70 px-2.5 py-0.5 font-semibold">
            POCKET SUNSHINE
          </span>
          <Sun className="animate-spin-slow h-5 w-5 text-[#A16207]" />
        </div>

        <div className="rounded-2xl bg-white/95 p-5 text-center shadow-md transition duration-300 group-hover:scale-[1.02]">
          <p className="font-serif text-2xl italic text-[#854D0E]">
            Hey {recipient} 🌻
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[#713F12]">
            Just a little sunlight for your pocket. You make ordinary mornings softer and every room lighter.
          </p>
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-[#854D0E]">
          <span>Warm affirmations + photos</span>
          <span>☀ 100% warm</span>
        </div>
      </div>
    );
  }

  // 6. Friendship Receipt (Realistic Thermal Paper + Barcode)
  if (slug === "receipt-of-us") {
    return (
      <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-[#D6D3CD] p-4 text-[#111827]">
        <div className="mx-auto flex h-full w-full max-w-[270px] flex-col justify-between rounded-sm bg-[#FAF9F6] p-4 font-mono text-[10px] shadow-lg transition duration-300 group-hover:-rotate-1">
          <div className="border-b border-dashed border-zinc-400 pb-2 text-center">
            <p className="text-xs font-bold tracking-widest">FRIENDSHIP MART</p>
            <p className="text-[9px] text-zinc-500">CUSTOMER: {recipient.toUpperCase()}</p>
          </div>

          <div className="my-auto space-y-1.5">
            <div className="flex justify-between">
              <span>2 AM RANTS (x99)</span>
              <span>₹0.00</span>
            </div>
            <div className="flex justify-between">
              <span>UNFILTERED HONESTY</span>
              <span>₹0.00</span>
            </div>
            <div className="flex justify-between">
              <span>ICED COFFEE RUNS</span>
              <span>₹0.00</span>
            </div>
            <div className="flex justify-between border-t border-dashed border-zinc-300 pt-1.5 font-bold">
              <span>TOTAL VALUE</span>
              <span>PRICELESS</span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-1.5 border-t border-dashed border-zinc-400 pt-2">
            <BarcodeSvg />
            <span className="text-[8px] tracking-widest text-zinc-500">
              THANK YOU FOR BEING REAL
            </span>
          </div>
        </div>
      </div>
    );
  }

  // 7. Chaos Monthly (Tabloid Cover)
  if (slug === "chaos-magazine") {
    return (
      <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#FFEDD5] via-[#FED7AA] to-[#FDBA74] p-4 text-[#7C2D12]">
        <div className="border-b-2 border-[#7C2D12] pb-1.5 text-center">
          <p className="font-serif text-xl font-bold tracking-tight">THE CHAOS DAILY</p>
        </div>

        <div className="my-auto flex items-center gap-3 rounded-2xl bg-white/90 p-3 shadow-md">
          {p1 ? (
            <img
              src={p1}
              alt=""
              className="h-28 w-24 shrink-0 rounded-xl object-cover shadow-xs"
            />
          ) : (
            <div className="h-28 w-24 shrink-0 rounded-xl bg-orange-200" />
          )}
          <div>
            <span className="rounded bg-[#C2410C] px-2 py-0.5 font-mono text-[9px] font-bold text-white">
              BREAKING
            </span>
            <p className="mt-2 text-sm font-bold leading-snug text-[#1C1917]">
              {recipient} &amp; bestie caught sharing 1 braincell again.
            </p>
            <p className="mt-1 font-mono text-[10px] text-[#9A3412]">Inside: full evidence</p>
          </div>
        </div>

        <div className="flex justify-between font-mono text-[10px] font-medium">
          <span>VOL. 09 · BESTIE ISSUE</span>
          <span>₹99 · KEEPSAKE</span>
        </div>
      </div>
    );
  }

  // 8. Coffee Truce (Café Voucher Apology)
  if (slug === "coffee-truce") {
    return (
      <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#EDE0D4] to-[#E6CCB2] p-5 text-[#432818]">
        <div className="flex items-center justify-between font-mono text-[10px]">
          <span>CAFÉ PEACE OFFERING</span>
          <Coffee className="h-4 w-4 text-[#7F5539]" />
        </div>

        <div className="rounded-2xl border-2 border-dashed border-[#9C6644] bg-[#FFFDF9] p-4 text-center shadow-md transition duration-300 group-hover:-translate-y-1">
          <span className="rounded-full bg-[#F5EBE0] px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-[#7F5539]">
            Admit One · {recipient}
          </span>
          <p className="mt-2 font-serif text-xl italic text-[#432818]">
            1x Iced Coffee + A Real Sorry
          </p>
          <p className="mt-1.5 text-xs text-[#6F4E37]">
            No excuses, no ego. Just me wanting to make it right.
          </p>
        </div>

        <div className="flex items-center justify-between font-mono text-[10px]">
          <span>Interactive truce button</span>
          <span>☕ Valid forever</span>
        </div>
      </div>
    );
  }

  // 9. Player One (Retro Pixel Handheld Screen)
  if (slug === "player-one") {
    return (
      <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl border-4 border-[#1F2937] bg-[#0B1F17] p-5 text-[#6EE7B7]">
        <div className="flex items-center justify-between font-mono text-[10px]">
          <span className="inline-flex items-center gap-1.5">
            <Gamepad2 className="h-3.5 w-3.5" /> CO-OP EDITION
          </span>
          <span className="text-rose-400">♥ ♥ ♥ ♥ ♥</span>
        </div>

        <div className="rounded-xl border border-emerald-400/30 bg-[#102E22] p-4 font-mono shadow-inner">
          <p className="text-[10px] text-emerald-300">PLAYER 1: {recipient.toUpperCase()}</p>
          <p className="mt-1 text-base font-bold tracking-wide text-white">
            BEST BOYFRIEND LVL 99
          </p>
          <div className="mt-3 space-y-1.5 text-[10px]">
            <div className="flex justify-between">
              <span>PATIENCE</span>
              <span className="text-amber-300">MAXED</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-emerald-950">
              <div className="h-full w-11/12 rounded-full bg-gradient-to-r from-emerald-400 to-teal-300" />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-emerald-300">
          <span className="animate-pulse">▸ PRESS START</span>
          <span>8-BIT AUDIO</span>
        </div>
      </div>
    );
  }

  // 10. Main Character (Perforated Cinema Premiere Ticket)
  if (slug === "main-character") {
    return (
      <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-b from-[#2B0C1F] via-[#4A1234] to-[#2B0C1F] p-5 text-[#FCE7F3]">
        <div className="pointer-events-none absolute left-1/2 top-0 h-32 w-44 -translate-x-1/2 rounded-full bg-pink-400/20 blur-2xl" />
        <div className="flex items-center justify-between font-mono text-[10px] text-pink-200">
          <span className="inline-flex items-center gap-1">
            <Film className="h-3.5 w-3.5" /> PREMIERE TICKET
          </span>
          <span>★ 10/10</span>
        </div>

        {/* Ticket Stub with Side Cutouts */}
        <div className="relative rounded-2xl border border-pink-300/35 bg-white/10 p-4 text-center backdrop-blur-md transition duration-300 group-hover:scale-[1.02]">
          <div className="absolute -left-2.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-[#3A0E29]" />
          <div className="absolute -right-2.5 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full bg-[#3A0E29]" />
          <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-pink-300">
            Now Showing · Starring
          </p>
          <p className="mt-1 font-serif text-3xl italic text-white">{recipient}</p>
          <p className="mt-2 text-xs text-pink-100">
            “Steals the spotlight in every room.”
          </p>
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-pink-200/80">
          <span>ROW A · SEAT 01</span>
          <BarcodeSvg dark />
        </div>
      </div>
    );
  }

  // 11. Same Sky (Starry Night Constellation)
  if (slug === "same-sky") {
    return (
      <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-b from-[#090D1E] via-[#171B3D] to-[#262559] p-5 text-white">
        <span className="animate-twinkle absolute left-8 top-14 text-xs text-amber-200">✦</span>
        <span className="animate-twinkle absolute right-10 top-16 text-sm text-indigo-200">★</span>
        <span className="animate-twinkle absolute bottom-20 left-12 text-xs text-pink-200">✦</span>

        <div className="flex items-center justify-between font-mono text-[10px] text-indigo-200">
          <span>SAME SKY MAP</span>
          <Moon className="h-4 w-4 text-amber-200" />
        </div>

        <div className="my-auto text-center">
          <div className="mx-auto flex w-48 items-center justify-between">
            <div className="flex flex-col items-center">
              <div className="h-3 w-3 rounded-full bg-amber-300 shadow-[0_0_12px_#FCD34D]" />
              <span className="mt-1 font-mono text-[8px] text-indigo-200">YOU</span>
            </div>
            <div className="mb-3 h-px flex-1 border-t border-dashed border-indigo-300/60" />
            <div className="flex flex-col items-center">
              <div className="h-3 w-3 rounded-full bg-pink-300 shadow-[0_0_12px_#F9A8D4]" />
              <span className="mt-1 font-mono text-[8px] text-indigo-200">
                {recipient.toUpperCase()}
              </span>
            </div>
          </div>
          <p className="mt-4 font-serif text-xl italic text-indigo-50">
            Different cities, same moon.
          </p>
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-indigo-200/80">
          <span>Constellation + voice note</span>
          <span>🌙</span>
        </div>
      </div>
    );
  }

  // 12. You Did It! (Congrats Milestone Ticket)
  if (slug === "you-did-it") {
    return (
      <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#1D4ED8] via-[#2563EB] to-[#4F46E5] p-5 text-white">
        <div className="flex items-center justify-between font-mono text-[10px] text-blue-100">
          <span>CELEBRATION PASS</span>
          <Award className="h-4 w-4 text-amber-300" />
        </div>

        <div className="rounded-2xl bg-white p-4 text-center text-[#1E3A8A] shadow-xl transition duration-300 group-hover:-translate-y-1">
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-800">
            BIG MILESTONE 🎉
          </span>
          <p className="mt-2 font-serif text-2xl italic">You did it, {recipient}!</p>
          <p className="mt-1 text-xs text-slate-600">
            All those late nights paid off. So proud of you!
          </p>
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-blue-100">
          <span>Interactive confetti inside</span>
          <span>🎓 ✨</span>
        </div>
      </div>
    );
  }

  // 13. Golden Year (Champagne Foil Birthday)
  if (slug === "golden-year") {
    return (
      <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl border border-[#F3D89B] bg-gradient-to-br from-[#FFF9E8] via-[#FFEBB8] to-[#FCD36A] p-5 text-[#1C1917]">
        <div className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 rounded-full bg-white/60 blur-2xl" />
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-[#92400E]">
            <Star className="h-3 w-3 fill-[#D97706] text-[#D97706]" /> Golden Edition
          </span>
          <span className="animate-twinkle font-mono text-xs text-[#92400E]">✦ ✦</span>
        </div>

        <div className="my-auto text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B45309]">
            Celebrating {recipient}
          </p>
          <p className="mt-2 font-serif text-3xl italic leading-tight text-[#1C1917]">
            Here’s to your golden year.
          </p>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-[#F5D08A] bg-white/85 px-3.5 py-2 text-xs shadow-2xs">
          <span className="font-medium text-[#78350F]">Blow out candles + confetti</span>
          <EqBars color="#D97706" />
        </div>
      </div>
    );
  }

  // 14. Make a Wish (Interactive Multi-Tier Cake + Halo Glow)
  if (style === "birthday") {
    return (
      <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-b from-[#FFF7E2] via-[#FFEDC2] to-[#FFE099] p-5 text-[#1C1917]">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300/35 blur-2xl" />
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#B45309]">
            Happy birthday
          </span>
          <span className="rotate-2 rounded-full bg-white/95 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#D97706] shadow-xs">
            27 today! 🎂
          </span>
        </div>

        <div className="relative mx-auto my-1 flex flex-col items-center transition duration-300 group-hover:-translate-y-1.5">
          <div className="flex gap-3.5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex flex-col items-center">
                <div className="animate-flame h-3.5 w-2.5 rounded-full bg-gradient-to-t from-orange-500 via-amber-400 to-yellow-100 shadow-[0_0_12px_rgba(251,191,36,0.95)]" />
                <div className="mt-0.5 h-6 w-2 rounded-t-sm bg-gradient-to-b from-rose-300 to-rose-400" />
              </div>
            ))}
          </div>
          <div className="h-5 w-28 rounded-t-2xl border-b-2 border-rose-200 bg-white shadow-xs" />
          <div className="h-7 w-32 rounded-b-2xl bg-gradient-to-b from-[#FDE2E4] to-[#FBCFE8] shadow-md" />
        </div>

        <div className="text-center">
          <p className="text-lg font-semibold">
            Make a wish, <span className="font-serif italic text-[#D97706]">{recipient}</span>.
          </p>
          <p className="font-mono text-[10px] text-[#92400E]">Tap candles to blow out + confetti</p>
        </div>
      </div>
    );
  }

  // 15. Paper Hearts (Tactile Polaroid Scrapbook)
  if (style === "scrapbook") {
    return (
      <div className="bg-dot-paper relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#FFF0F4] to-[#FFE0E9] p-5 text-[#1C1917]">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-medium text-[#9D174D]">
            for {recipient}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-0.5 font-mono text-[10px] text-[#E14B65] shadow-2xs">
            <Heart className="h-3 w-3 fill-[#E14B65] text-[#E14B65]" /> 3 yrs
          </span>
        </div>

        <div className="relative mx-auto flex items-center justify-center gap-3 py-1">
          <div className="relative -rotate-6 rounded-xl bg-white p-1.5 pb-3 shadow-lg transition duration-300 group-hover:-rotate-9 group-hover:-translate-x-1">
            <div className="absolute -top-2 left-1/2 h-3.5 w-10 -translate-x-1/2 rotate-2 bg-[#FDE68A]/85" />
            {p1 ? (
              <img src={p1} alt="" className="h-24 w-28 rounded-lg object-cover" />
            ) : (
              <div className="h-24 w-28 rounded-lg bg-rose-200" />
            )}
            <p className="mt-1.5 text-center font-mono text-[9px] text-[#6B625B]">Lonavala rain</p>
          </div>

          <div className="relative rotate-6 rounded-xl bg-white p-1.5 pb-3 shadow-lg transition duration-300 group-hover:rotate-9 group-hover:translate-x-1">
            <div className="absolute -top-2 left-1/2 h-3.5 w-10 -translate-x-1/2 -rotate-3 bg-[#BFDBFE]/85" />
            {p2 ? (
              <img src={p2} alt="" className="h-24 w-28 rounded-lg object-cover" />
            ) : (
              <div className="h-24 w-28 rounded-lg bg-amber-200" />
            )}
            <p className="mt-1.5 text-center font-mono text-[9px] text-[#6B625B]">Us, honestly</p>
          </div>
        </div>

        <p className="truncate text-center font-serif text-sm italic text-[#831843]">
          “You steal my hoodie and call it ours.”
        </p>
      </div>
    );
  }

  // 16. Miles Apart (Perforated Boarding Pass)
  if (slug === "miles-apart") {
    return (
      <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#1E1B4B] via-[#312E81] to-[#581C87] p-5 text-white">
        <div className="flex items-center justify-between font-mono text-[10px] text-indigo-200">
          <span>BOARDING PASS</span>
          <span>700 KM APART</span>
        </div>

        <div className="relative rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-md">
          <div className="absolute -left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-[#2C2773]" />
          <div className="absolute -right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-[#3D217D]" />
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-xl font-bold tracking-wider">BLR</p>
              <p className="font-mono text-[10px] text-indigo-200">11:42 PM</p>
            </div>
            <div className="flex flex-1 items-center justify-center px-3">
              <div className="h-px flex-1 border-t border-dashed border-indigo-300/60" />
              <Plane className="mx-2 h-4 w-4 text-pink-300 transition duration-300 group-hover:translate-x-1.5" />
              <div className="h-px flex-1 border-t border-dashed border-indigo-300/60" />
            </div>
            <div className="text-right">
              <p className="font-mono text-xl font-bold tracking-wider">DEL</p>
              <p className="font-mono text-[10px] text-indigo-200">11:42 PM</p>
            </div>
          </div>
          <div className="mt-3 border-t border-dashed border-white/20 pt-2.5 text-center font-serif text-sm italic text-pink-200">
            For {recipient} · Counting down to next hug
          </div>
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-indigo-200/80">
          <span>SEAT ALWAYS YOURS</span>
          <BarcodeSvg dark />
        </div>
      </div>
    );
  }

  // 17. Midnight Notes (Dark 2:07 AM Chat UI)
  if (style === "chat") {
    return (
      <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-[#131022] p-5 text-white">
        <div className="pointer-events-none absolute -right-10 top-6 h-36 w-36 rounded-full bg-purple-600/25 blur-2xl" />
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-[#7C3AED] to-[#EC4899] text-xs font-bold">
              A
            </div>
            <div>
              <p className="text-xs font-semibold leading-none">Arjun</p>
              <span className="font-mono text-[10px] text-emerald-400">● typing at 2:07 am</span>
            </div>
          </div>
          <EqBars color="#A78BFA" />
        </div>

        <div className="my-auto space-y-2.5 text-xs">
          <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-white/10 px-3.5 py-2.5 text-slate-100">
            Couldn’t sleep, so I wrote you some stuff.
          </div>
          <div className="relative ml-auto max-w-[80%] rounded-2xl rounded-tr-sm bg-gradient-to-r from-[#6D28D9] to-[#7C3AED] px-3.5 py-2.5 text-white shadow-md">
            WHAT is this, you’re so cute
            <span className="absolute -bottom-2.5 -left-2 rounded-full bg-[#2E254D] px-2 py-0.5 text-[10px] shadow-xs">
              🥺❤️
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-indigo-300/80">
          <span>wishsite.to/for/{recipient.toLowerCase()}</span>
          <span>voice note + 7 pages</span>
        </div>
      </div>
    );
  }

  // 18. Patch Notes (macOS Changelog Window)
  if (style === "patchnotes") {
    return (
      <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-[#D8F3E5] p-4 text-[#1C1917]">
        <div className="overflow-hidden rounded-2xl border border-[#9CD9B9] bg-white shadow-md transition duration-300 group-hover:-translate-y-1">
          <div className="flex items-center justify-between border-b border-[#E5E7EB] bg-[#F3FAF6] px-3.5 py-2.5">
            <div className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </div>
            <span className="font-mono text-[10px] text-[#15803D]">friendship_v4.0.md</span>
          </div>
          <div className="space-y-2 p-4 font-mono text-[11px]">
            <p className="font-semibold text-[#115E3B]">Release notes for {recipient}</p>
            <p className="text-emerald-700">+ Added unlimited iced coffee runs</p>
            <p className="text-sky-700">~ Fixed 3-day silence bug</p>
            <p className="text-amber-700">! Known bug: same 2022 inside joke</p>
          </div>
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-[#15803D]">
          <span className="rounded-full bg-white/90 px-2.5 py-0.5 shadow-2xs">QA approved ✓</span>
          <span>Release cake included</span>
        </div>
      </div>
    );
  }

  // 19. Partner in Crime (Corkboard Evidence Pinboard)
  if (style === "polaroid") {
    return (
      <div className="bg-dot-paper relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-[#FFF0C2] p-4 text-[#1C1917]">
        <div className="flex items-center justify-between">
          <span className="-rotate-3 rounded border-2 border-[#B91C1C] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#B91C1C]">
            Confidential Alibi
          </span>
          <Camera className="h-4 w-4 text-[#92400E]" />
        </div>

        <div className="relative mx-auto w-full max-w-[235px] rotate-1 rounded-xl bg-white p-2.5 pb-3 shadow-lg transition duration-300 group-hover:rotate-0">
          <div className="mx-auto -mt-4 mb-1.5 h-3 w-3 rounded-full bg-rose-600 shadow-sm" />
          {p1 ? (
            <img src={p1} alt="" className="h-24 w-full rounded-lg object-cover" />
          ) : (
            <div className="h-24 w-full rounded-lg bg-amber-100" />
          )}
          <p className="mt-2 font-mono text-[10px] font-medium text-[#1C1917]">
            Exhibit A: If asked, we weren’t there.
          </p>
        </div>

        <div className="flex justify-between font-mono text-[10px] text-[#92400E]">
          <span>Partner: {recipient}</span>
          <span>Ride or die</span>
        </div>
      </div>
    );
  }

  // 20. Little Sorry (Rainy Window Stationery)
  if (slug === "little-sorry") {
    return (
      <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-b from-[#DBEAFE] to-[#EFF6FF] p-5 text-[#1E3A8A]">
        <div className="flex items-center justify-between font-mono text-[10px]">
          <span>LITTLE SORRY</span>
          <span>☁️ 💧</span>
        </div>

        <div className="bg-lined-paper rounded-2xl border border-[#BFDBFE] bg-white p-5 shadow-md transition duration-300 group-hover:-translate-y-1">
          <p className="font-serif text-xl italic text-[#1E3A8A]">Dear {recipient},</p>
          <p className="mt-2 text-xs leading-[26px] text-[#475569]">
            Can we rewind yesterday? Being right never matters more than us.
          </p>
        </div>

        <div className="flex items-center justify-between font-mono text-[10px] text-[#2563EB]">
          <span>Coffee truce? ☕</span>
          <span>No ego · 6 pages</span>
        </div>
      </div>
    );
  }

  // 21. White Flag (Wax-Sealed Apology Letter)
  if (style === "apology") {
    return (
      <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#E2ECFE] to-[#D4E4FE] p-5 text-[#1C1917]">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-medium text-[#1D4ED8]">
            Peace offering
          </span>
          <span className="rounded-full bg-white/90 px-2.5 py-0.5 font-mono text-[10px] text-[#1D4ED8]">
            🏳️ White Flag
          </span>
        </div>

        <div className="bg-lined-paper relative rounded-2xl border border-[#C7D7FE] bg-white p-5 shadow-md transition duration-300 group-hover:-translate-y-1">
          <div className="absolute -right-2.5 -top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-[#2563EB] text-sm text-white shadow-md">
            🕊️
          </div>
          <p className="font-serif text-xl italic text-[#1C1917]">Dear {recipient},</p>
          <p className="mt-2 line-clamp-3 text-xs leading-[26px] text-[#4B5563]">
            Jokes aside. I was wrong, and I made you feel like you didn’t matter. You always do.
          </p>
        </div>

        <span className="font-mono text-[10px] text-[#1D4ED8]">
          Interactive truce button inside →
        </span>
      </div>
    );
  }

  // 22. Thank You Always (Botanical Keepsake)
  if (slug === "thank-you-always") {
    return (
      <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#ECFDF5] to-[#C6F6D5] p-5 text-[#064E3B]">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider">
          <span>Gratitude Keepsake</span>
          <span>🌿</span>
        </div>

        <div className="rounded-2xl border border-[#A7F3D0] bg-white/95 p-5 text-center shadow-md">
          <p className="font-serif text-2xl italic text-[#064E3B]">
            Thank you, {recipient}.
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[#047857]">
            For every quiet sacrifice, warm meal, and always believing first.
          </p>
        </div>

        <div className="flex justify-between font-mono text-[10px] text-[#047857]">
          <span>Pressed botanical theme</span>
          <span>Forever link</span>
        </div>
      </div>
    );
  }

  // 23. Soft Launch (Cassette + Green Flags)
  if (style === "softlaunch") {
    return (
      <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-[#E7E2D6] p-5 text-[#1C1917]">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-medium text-[#3A5A40]">
            for {recipient}
          </span>
          <Disc3 className="animate-spin-slow h-4 w-4 text-[#3A5A40]" />
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between rounded-xl border border-[#D5CFC2] bg-[#FAF8F4] px-3.5 py-2.5 shadow-sm">
            <span className="font-mono text-[10px] font-semibold uppercase text-[#3A5A40]">
              SIDE A · SUNDAY DRIVE
            </span>
            <EqBars color="#3A5A40" />
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-white/95 px-3.5 py-2.5 text-xs shadow-xs">
            <Check className="h-3.5 w-3.5 shrink-0 text-[#3A5A40]" />
            <span>Remembers the tiny stuff</span>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-white/95 px-3.5 py-2.5 text-xs shadow-xs">
            <Check className="h-3.5 w-3.5 shrink-0 text-[#3A5A40]" />
            <span>Makes a plan &amp; actually does it</span>
          </div>
        </div>

        <span className="font-mono text-[10px] text-[#3A5A40]">Nap mode · Green flags</span>
      </div>
    );
  }

  // 24. Top Fan (VIP Editorial Magazine Cover)
  return (
    <div className="relative flex h-72 flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#FFE0EF] via-[#FFC9E4] to-[#F9A8D4] p-5 text-[#1C1917]">
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-[#BE185D] px-2.5 py-0.5 font-mono text-[10px] font-medium text-white">
          VIP ISSUE #01
        </span>
        <Sparkles className="h-4 w-4 text-[#BE185D]" />
      </div>

      <div className="flex items-center gap-3.5 rounded-2xl bg-white/95 p-3 shadow-md transition duration-300 group-hover:-translate-y-1">
        {p1 ? (
          <img src={p1} alt="" className="h-28 w-24 shrink-0 rounded-xl object-cover" />
        ) : (
          <div className="h-28 w-24 shrink-0 rounded-xl bg-pink-200" />
        )}
        <div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#BE185D]">
            From your #1 fan
          </p>
          <p className="mt-1 font-serif text-2xl italic leading-tight text-[#1C1917]">
            {recipient}
          </p>
          <p className="mt-1.5 text-[11px] leading-snug text-[#6B625B]">
            My favourite pics &amp; hype notes in one place.
          </p>
        </div>
      </div>

      <div className="flex justify-between font-mono text-[10px] text-[#9D174D]">
        <span>Fan cam gallery</span>
        <span>♥ Forever cheering</span>
      </div>
    </div>
  );
}
