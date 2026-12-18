import { ExternalLink, Lock, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { FRONTEND_URL, adminRequest } from "../lib/api";

export default function GiftsManagerPage() {
  const [gifts, setGifts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    adminRequest("/gifts/admin/all")
      .then((res) => setGifts(res.gifts || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    try {
      await adminRequest(`/gifts/admin/${id}`, { method: "DELETE" });
      setGifts((prev) => prev.filter((g) => g._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const filtered = gifts.filter((g) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      g.recipientName.toLowerCase().includes(q) ||
      g.senderName.toLowerCase().includes(q) ||
      g.slug.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-[#E14B65]">
            Creations
          </span>
          <h1 className="mt-1 text-3xl font-semibold text-[#1C1917]">Gift Pages</h1>
        </div>

        <div className="relative w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B8178]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search recipient or slug..."
            className="w-full rounded-full border border-[#DFD5C9] bg-white py-2 pl-10 pr-4 text-xs"
          />
        </div>
      </div>

      {error && <p className="text-xs text-rose-600">{error}</p>}

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-[#EFE8DE]" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#E7DFD5] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EFE8DE] bg-[#FBF8F3] font-mono text-[11px] uppercase text-[#6B625B]">
              <tr>
                <th className="px-5 py-3.5">Recipient / Sender</th>
                <th className="px-5 py-3.5">Template</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Views / Reactions</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EAE2]">
              {filtered.map((gift) => (
                <tr key={gift._id} className="hover:bg-[#FCF9F4]">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5 font-semibold text-[#1C1917]">
                      <span>
                        {gift.recipientName} ← {gift.senderName}
                      </span>
                      {gift.hasPassword && <Lock className="h-3 w-3 text-[#6B625B]" />}
                    </div>
                    <div className="font-mono text-[11px] text-[#6B625B]">/for/{gift.slug}</div>
                  </td>
                  <td className="px-5 py-4">
                    <div>{gift.templateTitle}</div>
                    <div className="font-mono text-[11px] text-[#6B625B]">{gift.occasion}</div>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] ${
                        gift.status === "published"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {gift.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 font-mono">
                    {gift.viewsCount} views · {gift.reactions?.length || 0} reactions
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <a
                        href={`${FRONTEND_URL}/for/${gift.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg p-1.5 text-[#6B625B] hover:bg-[#F5EFE6] hover:text-[#1C1917]"
                        title="Open gift page"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDelete(gift._id)}
                        className="rounded-lg p-1.5 text-[#8B8178] hover:bg-rose-50 hover:text-rose-600"
                        title="Delete gift"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
