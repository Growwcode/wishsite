import { ExternalLink, Eye, Heart, Pencil } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest, getToken } from "../lib/api";

export default function MyGiftsPage() {
  const [gifts, setGifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const token = getToken();

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    apiRequest("/gifts/mine")
      .then((data) => setGifts(data.gifts || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  if (!token) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="font-serif text-3xl italic">Sign in to see your gifts</h1>
        <p className="mt-2 text-sm text-[#4E6765]">
          Access drafts, published links, view counts, and recipient reactions.
        </p>
        <Link
          to="/sign-in"
          className="mt-6 inline-block rounded-full bg-[#064E4B] px-6 py-3 text-sm font-medium text-white"
        >
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-[#D98A16]">
            Your studio
          </span>
          <h1 className="mt-1 text-3xl font-semibold text-[#0B2524]">My Gifts</h1>
        </div>
        <Link
          to="/templates"
          className="rounded-full bg-[#064E4B] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#08635F]"
        >
          Create new gift
        </Link>
      </div>

      {error && <p className="mt-4 text-sm text-rose-600">{error}</p>}

      {loading ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {[1, 2].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-3xl bg-[#E2ECEA]" />
          ))}
        </div>
      ) : gifts.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-[#D5E3E0] bg-white p-12 text-center">
          <p className="text-sm text-[#4E6765]">You haven’t created any gift pages yet.</p>
          <Link
            to="/templates"
            className="mt-4 inline-block rounded-full bg-[#064E4B] px-5 py-2.5 text-xs font-medium text-white"
          >
            Browse templates
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {gifts.map((gift) => (
            <div
              key={gift._id}
              className="flex flex-col justify-between rounded-3xl border border-[#D5E3E0] bg-white p-6 shadow-2xs"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium ${
                      gift.status === "published"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {gift.status}
                  </span>
                  <span className="font-mono text-xs text-[#4E6765]">{gift.occasion}</span>
                </div>

                <h2 className="mt-3 text-lg font-semibold text-[#0B2524]">
                  For {gift.recipientName}
                </h2>
                <p className="mt-1 text-xs text-[#4E6765]">{gift.templateTitle}</p>

                <div className="mt-4 flex items-center gap-4 font-mono text-xs text-[#4E6765]">
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3.5 w-3.5" /> {gift.viewsCount} views
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Heart className="h-3.5 w-3.5 text-[#D98A16]" /> {gift.reactions?.length || 0} reactions
                  </span>
                </div>

                {gift.reactions?.length > 0 && (
                  <div className="mt-4 space-y-1.5 rounded-2xl bg-[#F7FAF9] p-3 text-xs">
                    {gift.reactions.slice(-2).map((r, idx) => (
                      <div key={idx} className="text-[#294442]">
                        <span className="mr-1.5">{r.emoji}</span>
                        <span>{r.message || "Sent a reaction!"}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 flex items-center gap-2">
                <Link
                  to={`/studio/edit/${gift._id}`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#C6DBD6] px-4 py-2 text-xs font-medium text-[#064E4B] hover:bg-[#EAF4F1]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </Link>
                {gift.status === "published" && (
                  <Link
                    to={`/for/${gift.slug}`}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#064E4B] px-4 py-2 text-xs font-medium text-white"
                  >
                    <span>Open link</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
