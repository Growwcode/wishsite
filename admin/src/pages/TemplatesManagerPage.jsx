import { Plus, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { adminRequest } from "../lib/api";

export default function TemplatesManagerPage() {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    occasion: "Birthday",
    tagline: "",
    price: 99,
    pagesCount: 7,
    gamesCount: 5,
    previewStyle: "birthday",
    themeColor: "#FFF3D6",
    accentColor: "#E06D2D",
  });

  const loadTemplates = () => {
    setLoading(true);
    adminRequest("/templates?includeInactive=true")
      .then((res) => setTemplates(res.templates || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const toggleField = async (tpl, field) => {
    try {
      const res = await adminRequest(`/templates/${tpl._id}`, {
        method: "PATCH",
        body: JSON.stringify({ [field]: !tpl[field] }),
      });
      setTemplates((prev) => prev.map((t) => (t._id === tpl._id ? res.template : t)));
    } catch (err) {
      setError(err.message);
    }
  };

  const updatePrice = async (tpl, newPrice) => {
    const parsed = Number(newPrice);
    if (Number.isNaN(parsed) || parsed < 0) return;
    try {
      const res = await adminRequest(`/templates/${tpl._id}`, {
        method: "PATCH",
        body: JSON.stringify({ price: parsed }),
      });
      setTemplates((prev) => prev.map((t) => (t._id === tpl._id ? res.template : t)));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await adminRequest("/templates", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          defaultContent: {
            recipientName: "Alex",
            senderName: "Sam",
            headline: form.title,
            letterBody: "Write something unforgettable here.",
            songTitle: "Warm Acoustic Loop",
            interactiveGameType: "hearts",
            photos: [],
            memoryCards: [
              { title: "Memory #1", caption: "Always one of my favourite days." },
            ],
          },
        }),
      });
      setTemplates((prev) => [...prev, res.template]);
      setModalOpen(false);
      setForm({
        title: "",
        occasion: "Birthday",
        tagline: "",
        price: 99,
        pagesCount: 7,
        gamesCount: 5,
        previewStyle: "birthday",
        themeColor: "#FFF3D6",
        accentColor: "#E06D2D",
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await adminRequest(`/templates/${id}`, { method: "DELETE" });
      setTemplates((prev) => prev.filter((t) => t._id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-[#D98A16]">
            Catalog
          </span>
          <h1 className="mt-1 text-3xl font-semibold text-[#064E4B]">Templates</h1>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#064E4B] px-5 py-2.5 text-xs font-medium text-white hover:bg-[#08635F]"
        >
          <Plus className="h-4 w-4" />
          <span>New template</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-[#E2ECEA]" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#D5E3E0] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E2ECEA] bg-[#F7FAF9] font-mono text-[11px] uppercase text-[#4E6765]">
              <tr>
                <th className="px-5 py-3.5">Template</th>
                <th className="px-5 py-3.5">Occasion</th>
                <th className="px-5 py-3.5">Price (₹)</th>
                <th className="px-5 py-3.5">New badge</th>
                <th className="px-5 py-3.5">Active</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2ECEA]">
              {templates.map((tpl) => (
                <tr key={tpl._id} className="hover:bg-[#F4F8F7]">
                  <td className="px-5 py-4">
                    <div className="font-semibold text-[#064E4B]">{tpl.title}</div>
                    <div className="font-mono text-[11px] text-[#4E6765]">{tpl.slug}</div>
                  </td>
                  <td className="px-5 py-4">{tpl.occasion}</td>
                  <td className="px-5 py-4">
                    <input
                      type="number"
                      defaultValue={tpl.price}
                      onBlur={(e) => updatePrice(tpl, e.target.value)}
                      className="w-20 rounded-lg border border-[#C6DBD6] bg-[#F7FAF9] px-2 py-1 font-mono text-xs"
                    />
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => toggleField(tpl, "isNewTemplate")}
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] ${
                        tpl.isNewTemplate
                          ? "bg-[#EAF4F1] text-[#92400E]"
                          : "bg-zinc-100 text-zinc-500"
                      }`}
                    >
                      {tpl.isNewTemplate ? "New" : "Standard"}
                    </button>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => toggleField(tpl, "isActive")}
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] ${
                        tpl.isActive
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-zinc-100 text-zinc-500"
                      }`}
                    >
                      {tpl.isActive ? "Active" : "Hidden"}
                    </button>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(tpl._id)}
                      className="rounded-lg p-1.5 text-[#64827F] hover:bg-rose-50 hover:text-rose-600"
                      title="Delete template"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="w-full max-w-md rounded-3xl border border-[#D5E3E0] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Create Template</h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-medium">Title</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#C6DBD6] px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium">Occasion</label>
                  <input
                    type="text"
                    required
                    value={form.occasion}
                    onChange={(e) => setForm({ ...form, occasion: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#C6DBD6] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-medium">Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    className="mt-1 w-full rounded-xl border border-[#C6DBD6] px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium">Tagline</label>
                <input
                  type="text"
                  required
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#C6DBD6] px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-medium">Card Style</label>
                <select
                  value={form.previewStyle}
                  onChange={(e) => setForm({ ...form, previewStyle: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-[#C6DBD6] px-3 py-2"
                >
                  <option value="birthday">Birthday</option>
                  <option value="scrapbook">Scrapbook</option>
                  <option value="chat">Chat</option>
                  <option value="patchnotes">Patch Notes</option>
                  <option value="polaroid">Polaroid</option>
                  <option value="apology">Apology</option>
                  <option value="softlaunch">Soft Launch</option>
                  <option value="fancam">Fan Cam</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full rounded-full bg-[#064E4B] py-2.5 text-sm font-medium text-white"
              >
                Save template
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
