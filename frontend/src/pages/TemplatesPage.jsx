import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import TemplateCard from "../components/TemplateCard";
import { apiRequest } from "../lib/api";

export default function TemplatesPage() {
  const { occasion: routeOccasion } = useParams();
  const [templates, setTemplates] = useState([]);
  const [selectedOccasion, setSelectedOccasion] = useState(
    routeOccasion ? decodeURIComponent(routeOccasion) : "All",
  );
  const [search, setSearch] = useState("");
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

  const occasions = ["All", ...Array.from(new Set(templates.map((t) => t.occasion)))];
  const filtered = templates.filter((t) => {
    const matchOcc =
      selectedOccasion === "All" ||
      t.occasion.toLowerCase() === selectedOccasion.toLowerCase();
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.occasion.toLowerCase().includes(q) ||
      t.tagline.toLowerCase().includes(q);
    return matchOcc && matchSearch;
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-[#E14B65]">
            Template gallery
          </span>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-[#1C1917]">
            Pick a <span className="font-serif italic">template.</span>
          </h1>
          <p className="mt-2 text-sm text-[#6B625B]">
            Try any design for free. Pay ₹99 once only when you’re ready to publish the link.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B8178]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search birthday, apology..."
            className="w-full rounded-full border border-[#DFD5C9] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1C1917] focus:border-[#1C1917] focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-7 flex flex-wrap gap-2">
        {occasions.map((occ) => (
          <button
            key={occ}
            type="button"
            onClick={() => setSelectedOccasion(occ)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
              selectedOccasion.toLowerCase() === occ.toLowerCase()
                ? "bg-[#1C1917] text-white"
                : "border border-[#E7DFD5] bg-white text-[#6B625B] hover:text-[#1C1917]"
            }`}
          >
            {occ}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-96 animate-pulse rounded-[1.75rem] bg-[#EFE8DE]" />
          ))}
        </div>
      ) : apiError ? (
        <div className="mt-12 rounded-3xl border border-amber-200 bg-amber-50 p-8 text-center text-sm text-amber-900">
          Could not load templates from the backend ({apiError}). Make sure the backend server is running on port 5000.
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-12 rounded-3xl border border-[#E7DFD5] bg-white p-12 text-center">
          <p className="text-base font-medium text-[#1C1917]">No matching templates found.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedOccasion("All");
              setSearch("");
            }}
            className="mt-4 rounded-full bg-[#1C1917] px-5 py-2 text-xs font-medium text-white"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((template) => (
            <TemplateCard key={template._id || template.slug} template={template} />
          ))}
        </div>
      )}
    </div>
  );
}
