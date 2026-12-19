import {
  ArrowUpRight,
  Check,
  Eye,
  Search,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import GiftExperience from "../components/GiftExperience";
import TemplateCard from "../components/TemplateCard";
import TemplatePreviewVisual from "../components/TemplatePreviewVisual";
import { apiRequest } from "../lib/api";

const OCCASION_EMOJIS = {
  All: "✦",
  Birthday: "🎂",
  Anniversary: "💖",
  "Love letter": "💌",
  "Friendship Day": "🫂",
  "Best Friends Day": "⚡",
  Apology: "🕊️",
  "Boyfriend's Day": "🎮",
  "Girlfriend's Day": "🎬",
  "Long Distance": "🌙",
  "Thank You": "🌿",
  Congrats: "🎓",
};

const GAME_FILTERS = [
  { value: "all", label: "All interactions" },
  { value: "3d-rooms", label: "3D Interactive Rooms & Doors" },
  { value: "candles", label: "Birthday candles" },
  { value: "hearts", label: "Heart tapper" },
  { value: "reasons", label: "Flip notes" },
  { value: "apology", label: "Peace truce" },
];

export default function TemplatesPage() {
  const { occasion: routeOccasion } = useParams();
  const navigate = useNavigate();

  const [templates, setTemplates] = useState([]);
  const [selectedOccasion, setSelectedOccasion] = useState(
    routeOccasion ? decodeURIComponent(routeOccasion) : "All",
  );
  const [search, setSearch] = useState("");
  const [gameFilter, setGameFilter] = useState("all");
  const [sortBy, setSortBy] = useState("featured");
  const [quickPreviewTpl, setQuickPreviewTpl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    if (routeOccasion) {
      setSelectedOccasion(decodeURIComponent(routeOccasion));
    }
  }, [routeOccasion]);

  useEffect(() => {
    setLoading(true);
    apiRequest("/templates")
      .then((data) => {
        setTemplates(data.templates || []);
        setApiError("");
      })
      .catch((err) => {
        setApiError(err.message || "Failed to reach backend API.");
      })
      .finally(() => setLoading(false));
  }, []);

  const occasionCounts = useMemo(() => {
    const map = { All: templates.length };
    for (const t of templates) {
      map[t.occasion] = (map[t.occasion] || 0) + 1;
    }
    return map;
  }, [templates]);

  const occasions = useMemo(
    () => ["All", ...Array.from(new Set(templates.map((t) => t.occasion)))],
    [templates],
  );

  const orderedTemplates = useMemo(() => {
    const score = (t) => {
      if (t.slug === "knock-birthday-room") return 10;
      if ((t.previewStyle || "").startsWith("three-room-")) return 3;
      if ((t.previewStyle || "").startsWith("three-")) return 2;
      if (t.isNewTemplate) return 1;
      return 0;
    };
    return [...templates].sort((a, b) => score(b) - score(a));
  }, [templates]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = orderedTemplates.filter((t) => {
      const matchOcc =
        selectedOccasion === "All" ||
        t.occasion.toLowerCase() === selectedOccasion.toLowerCase();
      const matchGame =
        gameFilter === "all" ||
        (gameFilter === "3d-rooms"
          ? (t.previewStyle || "").startsWith("three-room-")
          : t.defaultContent?.interactiveGameType === gameFilter);
      const matchSearch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.occasion.toLowerCase().includes(q) ||
        t.tagline.toLowerCase().includes(q) ||
        (t.description || "").toLowerCase().includes(q);
      return matchOcc && matchGame && matchSearch;
    });

    if (sortBy === "newest") {
      return [...list].sort((a, b) => Number(b.isNewTemplate) - Number(a.isNewTemplate));
    }
    if (sortBy === "pages") {
      return [...list].sort((a, b) => (b.pagesCount || 0) - (a.pagesCount || 0));
    }
    if (sortBy === "games") {
      return [...list].sort((a, b) => (b.gamesCount || 0) - (a.gamesCount || 0));
    }
    return list;
  }, [orderedTemplates, selectedOccasion, gameFilter, search, sortBy]);

  const spotlightTemplate =
    selectedOccasion === "All" && !search.trim() && gameFilter === "all" && orderedTemplates.length > 0
      ? orderedTemplates[0]
      : null;

  const handleSurpriseMe = () => {
    if (!templates.length) return;
    const pick = templates[Math.floor(Math.random() * templates.length)];
    setQuickPreviewTpl(pick);
  };

  const resetFilters = () => {
    setSelectedOccasion("All");
    setGameFilter("all");
    setSortBy("featured");
    setSearch("");
  };

  return (
    <div>
      {/* Top Studio Header Banner */}
      <section className="bg-dot-paper relative overflow-hidden border-b border-[#D5E3E0] bg-gradient-to-b from-[#ECF4F2]/75 to-[#F7FAF9]">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#FDE68A]/40 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-64 w-64 rounded-full bg-[#99F6E4]/35 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-12">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FDE68A] bg-[#FEF3C7] px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-[#92400E]">
                <Sparkles className="h-3 w-3 text-[#D98A16]" />
                <span>wishSite Gallery · {templates.length || 24} Designs</span>
              </span>
              <h1 className="mt-3 text-4xl font-semibold tracking-tight text-[#0B2524] sm:text-5xl">
                Find the perfect{" "}
                <span className="font-serif italic text-[#0D8A82]">template.</span>
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-[#4E6765] sm:text-base">
                Every design is free to customize and preview live. Pay ₹99 once only when you publish the permanent link.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleSurpriseMe}
                disabled={templates.length === 0}
                className="inline-flex items-center gap-2 rounded-full border border-[#C6DBD6] bg-white px-4 py-2.5 text-xs font-medium text-[#064E4B] shadow-2xs transition hover:border-[#D98A16] hover:bg-[#FFFBEB] disabled:opacity-50"
              >
                <Shuffle className="h-3.5 w-3.5 text-[#D98A16]" />
                <span>Surprise me</span>
              </button>
              <Link
                to="/my-gifts"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#064E4B] px-5 py-2.5 text-xs font-medium text-white shadow-xs transition hover:bg-[#08635F]"
              >
                <span>My drafts &amp; gifts</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#FDE68A]" />
              </Link>
            </div>
          </div>

          {/* Pro Search & Filter Toolbar */}
          <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-[#D5E3E0] bg-white/95 p-3 shadow-sm backdrop-blur-xs md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64827F]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by occasion, mood, or title (e.g. birthday, receipt, vinyl)..."
                className="w-full rounded-xl border border-[#E2ECEA] bg-[#F7FAF9] py-2.5 pl-10 pr-9 text-sm text-[#0B2524] focus:border-[#064E4B] focus:bg-white focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#64827F] hover:bg-[#EAF4F1]"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5 rounded-xl border border-[#E2ECEA] bg-[#F7FAF9] px-3 py-2 text-xs">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#064E4B]" />
                <select
                  value={gameFilter}
                  onChange={(e) => setGameFilter(e.target.value)}
                  className="bg-transparent font-medium text-[#0B2524] focus:outline-none"
                  aria-label="Filter by interactive feature"
                >
                  {GAME_FILTERS.map((g) => (
                    <option key={g.value} value={g.value}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-xl border border-[#E2ECEA] bg-[#F7FAF9] px-3 py-2 text-xs font-medium text-[#0B2524] focus:border-[#064E4B] focus:outline-none"
                aria-label="Sort templates"
              >
                <option value="featured">Sort: Featured</option>
                <option value="newest">Sort: Newest first</option>
                <option value="pages">Sort: Most pages</option>
                <option value="games">Sort: Most games</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Main Gallery Layout (Sidebar + Grid) */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {/* Mobile Horizontal Occasion Chips */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2 lg:hidden">
          {occasions.map((occ) => {
            const active = selectedOccasion.toLowerCase() === occ.toLowerCase();
            return (
              <button
                key={occ}
                type="button"
                onClick={() => setSelectedOccasion(occ)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition ${
                  active
                    ? "bg-[#064E4B] text-white"
                    : "border border-[#D5E3E0] bg-white text-[#4E6765]"
                }`}
              >
                <span>{OCCASION_EMOJIS[occ] || "✦"}</span>
                <span>{occ}</span>
                <span className="font-mono text-[10px] opacity-75">
                  {occasionCounts[occ] || 0}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Desktop Sticky Category Sidebar */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-24 space-y-5">
              <div className="rounded-3xl border border-[#D5E3E0] bg-white p-4 shadow-2xs">
                <p className="px-2.5 pb-2 font-mono text-[11px] uppercase tracking-wider text-[#4E6765]">
                  Occasions
                </p>
                <div className="space-y-1">
                  {occasions.map((occ) => {
                    const active = selectedOccasion.toLowerCase() === occ.toLowerCase();
                    return (
                      <button
                        key={occ}
                        type="button"
                        onClick={() => setSelectedOccasion(occ)}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                          active
                            ? "bg-[#064E4B] text-white shadow-2xs"
                            : "text-[#4E6765] hover:bg-[#EAF4F1] hover:text-[#064E4B]"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{OCCASION_EMOJIS[occ] || "✦"}</span>
                          <span>{occ}</span>
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                            active
                              ? "bg-white/15 text-[#FDE68A]"
                              : "bg-[#F4F8F7] text-[#64827F]"
                          }`}
                        >
                          {occasionCounts[occ] || 0}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-3xl border border-[#D5E3E0] bg-[#ECF4F2] p-5 text-xs">
                <p className="font-semibold text-[#064E4B]">Included in every template</p>
                <ul className="mt-3 space-y-2 text-[#4E6765]">
                  {[
                    "Real-time mobile Studio preview",
                    "Midnight countdown unlock option",
                    "Optional secret passcode lock",
                    "Background song & emoji reactions",
                    "Link never expires · ₹99 once",
                  ].map((perk) => (
                    <li key={perk} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D8A82]" />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </aside>

          {/* Right: Results, Spotlight & Cards */}
          <div className="lg:col-span-9">
            {/* Active Results Header */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[#4E6765]">
                <span>
                  Showing <strong className="text-[#0B2524]">{filtered.length}</strong> of{" "}
                  {templates.length} templates
                </span>
                {selectedOccasion !== "All" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF4F1] px-2.5 py-0.5 font-mono text-[11px] text-[#064E4B]">
                    {selectedOccasion}
                    <button
                      type="button"
                      onClick={() => setSelectedOccasion("All")}
                      className="ml-0.5 hover:text-[#D98A16]"
                    >
                      ×
                    </button>
                  </span>
                )}
              </div>

              {(selectedOccasion !== "All" || gameFilter !== "all" || search) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="font-mono text-xs text-[#0D8A82] underline hover:text-[#064E4B]"
                >
                  Clear all filters
                </button>
              )}
            </div>

            {/* Editor's Spotlight Banner */}
            {spotlightTemplate && !loading && !apiError && (
              <div className="mb-8 overflow-hidden rounded-[2rem] border border-[#D5E3E0] bg-white p-5 shadow-sm sm:p-6">
                <div className="grid items-center gap-6 md:grid-cols-12">
                  <div className="md:col-span-6">
                    <div
                      onClick={() => setQuickPreviewTpl(spotlightTemplate)}
                      className="group cursor-pointer"
                    >
                      <TemplatePreviewVisual template={spotlightTemplate} />
                    </div>
                  </div>
                  <div className="md:col-span-6">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#92400E]">
                      <Sparkles className="h-3 w-3 text-[#D98A16]" />
                      <span>Most Popular · {spotlightTemplate.occasion}</span>
                    </span>
                    <h2 className="mt-3 text-2xl font-semibold text-[#0B2524] sm:text-3xl">
                      {spotlightTemplate.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#4E6765]">
                      {spotlightTemplate.description || spotlightTemplate.tagline}
                    </p>
                    <p className="mt-3 font-mono text-xs text-[#64827F]">
                      {spotlightTemplate.pagesCount} pages · {spotlightTemplate.gamesCount} interactive moments · ₹{spotlightTemplate.price} one-time
                    </p>
                    <div className="mt-5 flex flex-wrap gap-2.5">
                      <Link
                        to={`/studio/${spotlightTemplate.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#064E4B] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#08635F]"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-[#FBBF24]" />
                        <span>Customize {spotlightTemplate.title}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#FDE68A]" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setQuickPreviewTpl(spotlightTemplate)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#C6DBD6] px-4 py-2.5 text-xs font-medium text-[#064E4B] hover:bg-[#EAF4F1]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Quick demo</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Template Grid */}
            {loading ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-96 animate-pulse rounded-[1.75rem] bg-[#E2ECEA]" />
                ))}
              </div>
            ) : apiError ? (
              <div className="rounded-3xl border border-amber-200 bg-amber-50 p-8 text-center text-sm text-amber-900">
                Could not load templates from the backend ({apiError}). Make sure the backend server is running on port 5000.
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-3xl border border-[#D5E3E0] bg-white p-12 text-center">
                <p className="text-base font-medium text-[#0B2524]">
                  No templates match your current filters.
                </p>
                <p className="mt-1 text-xs text-[#4E6765]">
                  Try clearing your search or choosing another occasion.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 rounded-full bg-[#064E4B] px-5 py-2.5 text-xs font-medium text-white"
                >
                  Reset all filters
                </button>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((template) => (
                  <TemplateCard
                    key={template._id || template.slug}
                    template={template}
                    onQuickPreview={setQuickPreviewTpl}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Instant Quick-Preview Modal */}
      {quickPreviewTpl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-xs sm:p-4">
          <div className="relative max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-[1.5rem] border border-[#D5E3E0] bg-[#F7FAF9] p-4 shadow-2xl sm:rounded-[2rem] sm:p-7">
            <button
              type="button"
              onClick={() => setQuickPreviewTpl(null)}
              className="sticky float-right top-0 z-20 rounded-full border border-[#D5E3E0] bg-white p-2 text-[#064E4B] hover:bg-[#EAF4F1] sm:absolute sm:right-5 sm:top-5"
              aria-label="Close preview"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid items-center gap-6 md:grid-cols-12">
              <div className="md:col-span-5">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#92400E]">
                  {quickPreviewTpl.occasion}
                </span>
                <h2 className="mt-3 font-serif text-3xl italic text-[#064E4B]">
                  {quickPreviewTpl.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4E6765]">
                  {quickPreviewTpl.description || quickPreviewTpl.tagline}
                </p>

                <div className="mt-5 rounded-2xl border border-[#D5E3E0] bg-white p-4 text-xs">
                  <div className="flex justify-between py-1">
                    <span className="text-[#4E6765]">Pages &amp; moments</span>
                    <span className="font-mono font-semibold text-[#0B2524]">
                      {quickPreviewTpl.pagesCount} pages · {quickPreviewTpl.gamesCount} games
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-[#4E6765]">Publish fee</span>
                    <span className="font-mono font-semibold text-[#064E4B]">
                      ₹{quickPreviewTpl.price} once
                    </span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-[#4E6765]">Editing</span>
                    <span className="font-mono text-[#0D8A82]">Free to try</span>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => navigate(`/studio/${quickPreviewTpl.slug}`)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#064E4B] py-3 text-sm font-medium text-white transition hover:bg-[#08635F]"
                  >
                    <Sparkles className="h-4 w-4 text-[#FBBF24]" />
                    <span>Make it yours · ₹{quickPreviewTpl.price}</span>
                    <ArrowUpRight className="h-4 w-4 text-[#FDE68A]" />
                  </button>
                  <Link
                    to={`/preview/${quickPreviewTpl.slug}`}
                    className="text-center font-mono text-xs text-[#4E6765] underline hover:text-[#064E4B]"
                  >
                    Open full-page preview
                  </Link>
                </div>
              </div>

              <div className="md:col-span-7">
                <div className="mx-auto max-w-[370px]">
                  <GiftExperience
                    gift={{
                      templateSlug: quickPreviewTpl.slug,
                      occasion: quickPreviewTpl.occasion,
                      previewStyle: quickPreviewTpl.previewStyle,
                      themeColor: quickPreviewTpl.themeColor,
                      accentColor: quickPreviewTpl.accentColor,
                      recipientName: quickPreviewTpl.defaultContent?.recipientName,
                      senderName: quickPreviewTpl.defaultContent?.senderName,
                      headline: quickPreviewTpl.defaultContent?.headline,
                      letterBody: quickPreviewTpl.defaultContent?.letterBody,
                      songTitle: quickPreviewTpl.defaultContent?.songTitle,
                      interactiveGameType:
                        quickPreviewTpl.defaultContent?.interactiveGameType,
                      photos: quickPreviewTpl.defaultContent?.photos || [],
                      memoryCards: quickPreviewTpl.defaultContent?.memoryCards || [],
                      secretQuestion: quickPreviewTpl.defaultContent?.secretQuestion,
                      musicEnabled: true,
                    }}
                    compact
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
