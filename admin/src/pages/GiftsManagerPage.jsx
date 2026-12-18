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
          <span className="font-mono text-xs uppercase tracking-wider text-[#D98A16]">
            Creations
          </span>
          <h1 className="mt-1 text-3xl font-semibold text-[#064E4B]">Gift Pages</h1>
        </div>

        <div className="relative w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64827F]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search recipient or slug..."
            className="w-full rounded-full border border-[#C6DBD6] bg-white py-2 pl-10 pr-4 text-xs"
          />
        </div>
      </div>

      {error && <p className="text-xs text-rose-600">{error}</p>}

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-[#E2ECEA]" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#D5E3E0] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E2ECEA] bg-[#F7FAF9] font-mono text-[11px] uppercase text-[#4E6765]">
              <tr>
                <th className="px-5 py-3.5">Recipient / Sender</th>
                <th className="px-5 py-3.5">Template</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Views / Reactions</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2ECEA]">
              {filtered.map((gift) => (
                <tr key={gift._id} className="hover:bg-[#F4F8F7]">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5 font-semibold text-[#064E4B]">
                      <span>
                        {gift.recipientName} ← {gift.senderName}
                      </span>
                      {gift.hasPassword && <Lock className="h-3 w-3 text-[#4E6765]" />}
                    </div>
                    <div className="font-mono text-[11px] text-[#4E6765]">/for/{gift.slug}</div>
                  </td>
                  <td className="px-5 py-4">
                    <div>{gift.templateTitle}</div>
                    <div className="font-mono text-[11px] text-[#4E6765]">{gift.occasion}</div>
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
                        className="rounded-lg p-1.5 text-[#4E6765] hover:bg-[#EAF4F1] hover:text-[#064E4B]"
                        title="Open gift page"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                      <button
                        type="button"
                        onClick={() => handleDelete(gift._id)}
                        className="rounded-lg p-1.5 text-[#64827F] hover:bg-rose-50 hover:text-rose-600"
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
