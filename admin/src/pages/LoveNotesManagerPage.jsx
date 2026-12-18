import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { adminRequest } from "../lib/api";

export default function LoveNotesManagerPage() {
  const [notes, setNotes] = useState([]);
  const [authorName, setAuthorName] = useState("");
  const [occasion, setOccasion] = useState("Birthday");
  const [message, setMessage] = useState("");
  const [badge, setBadge] = useState("❤️");
  const [error, setError] = useState("");

  useEffect(() => {
    adminRequest("/love-notes?all=true")
      .then((res) => setNotes(res.loveNotes || []))
      .catch((err) => setError(err.message));
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await adminRequest("/love-notes", {
        method: "POST",
        body: JSON.stringify({ authorName, occasion, message, badge, isFeatured: true }),
      });
      setNotes((prev) => [res.loveNote, ...prev]);
      setAuthorName("");
      setMessage("");
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleFeatured = async (note) => {
    const res = await adminRequest(`/love-notes/${note._id}`, {
      method: "PATCH",
      body: JSON.stringify({ isFeatured: !note.isFeatured }),
    });
    setNotes((prev) => prev.map((n) => (n._id === note._id ? res.loveNote : n)));
  };

  const handleDelete = async (id) => {
    await adminRequest(`/love-notes/${id}`, { method: "DELETE" });
    setNotes((prev) => prev.filter((n) => n._id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono text-xs uppercase tracking-wider text-[#D98A16]">
          Social Proof
        </span>
        <h1 className="mt-1 text-3xl font-semibold text-[#064E4B]">Love Notes (DMs)</h1>
      </div>

      {error && <p className="text-xs text-rose-600">{error}</p>}

      <form
        onSubmit={handleAdd}
        className="grid gap-3 rounded-2xl border border-[#D5E3E0] bg-white p-5 sm:grid-cols-4"
      >
        <input
          type="text"
          required
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
          placeholder="Author (e.g. Priya R.)"
          className="rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-3 py-2 text-xs"
        />
        <input
          type="text"
          value={occasion}
          onChange={(e) => setOccasion(e.target.value)}
          placeholder="Occasion"
          className="rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-3 py-2 text-xs"
        />
        <input
          type="text"
          value={badge}
          onChange={(e) => setBadge(e.target.value)}
          placeholder="Emoji badge"
          className="rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-3 py-2 text-xs"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#064E4B] px-4 py-2 text-xs font-medium text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add DM note</span>
        </button>
        <textarea
          rows={2}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Customer reaction message..."
          className="rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-3 py-2 text-xs sm:col-span-4"
        />
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {notes.map((note) => (
          <div
            key={note._id}
            className="flex flex-col justify-between rounded-2xl border border-[#D5E3E0] bg-white p-5"
          >
            <p className="text-xs leading-relaxed text-[#3F3A36]">“{note.message}”</p>
            <div className="mt-4 flex items-center justify-between border-t border-[#E2ECEA] pt-3 text-xs">
              <div>
                <span className="font-semibold">{note.authorName}</span>
                <span className="ml-1.5 font-mono text-[11px] text-[#4E6765]">
                  {note.badge}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleFeatured(note)}
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] ${
                    note.isFeatured
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-zinc-100 text-zinc-500"
                  }`}
                >
                  {note.isFeatured ? "Featured" : "Hidden"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(note._id)}
                  className="text-[#64827F] hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
