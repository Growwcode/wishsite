import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  ImagePlus,
  Lock,
  Music,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import GiftExperience from "../components/GiftExperience";
import {
  apiRequest,
  getStoredUser,
  getToken,
  setAuthSession,
  uploadImageFile,
} from "../lib/api";

const SAMPLE_PHOTOS = [
  "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=80",
  "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=800&q=80",
];

const PREVIEW_STEPS = [
  { idx: 0, label: "Cover" },
  { idx: 1, label: "Letter" },
  { idx: 2, label: "Photos" },
  { idx: 3, label: "Game" },
  { idx: 4, label: "End" },
];

function compressImageToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 720;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function StudioPage() {
  const { slug, giftId } = useParams();
  const navigate = useNavigate();
  const currentUser = getStoredUser();

  const [tab, setTab] = useState("letter");
  const [previewPage, setPreviewPage] = useState(0);
  const [previewLockMode, setPreviewLockMode] = useState("none");
  const [mobilePane, setMobilePane] = useState("edit");
  const [razorpayConfig, setRazorpayConfig] = useState({ configured: false, keyId: "" });
  const [r2Configured, setR2Configured] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [template, setTemplate] = useState(null);
  const [savedGiftId, setSavedGiftId] = useState(giftId || "");
  const [publishedGift, setPublishedGift] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [authUser, setAuthUser] = useState(() => (getToken() ? currentUser : null));
  const [authMode, setAuthMode] = useState("login");
  const [authUsername, setAuthUsername] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authConfirmPassword, setAuthConfirmPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [buyerEmail, setBuyerEmail] = useState(currentUser?.email || "");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);

  const [form, setForm] = useState({
    recipientName: "",
    senderName: "",
    headline: "",
    letterBody: "",
    songTitle: "Our Song — Warm Acoustic",
    musicEnabled: true,
    interactiveGameType: "hearts",
    photos: [],
    memoryCards: [],
    secretQuestion: {
      enabled: true,
      type: "mcq",
      prompt: "",
      options: ["", "", "", ""],
      answer: "",
      popupMode: "mixed",
      popupWords: [],
    },
    unlockAt: "",
    password: "",
  });

  useEffect(() => {
    setLoading(true);
    setErrorMsg("");

    if (giftId) {
      apiRequest(`/gifts/by-id/${giftId}`)
        .then((data) => {
          const g = data.gift;
          setSavedGiftId(g._id);
          if (g.status === "published") {
            setPublishedGift(g);
          }
          setTemplate({
            slug: g.templateSlug,
            title: g.templateTitle,
            occasion: g.occasion,
            previewStyle: g.previewStyle,
            themeColor: g.themeColor,
            accentColor: g.accentColor,
            price: g.pricePaid || 99,
          });
          setForm({
            recipientName: g.recipientName,
            senderName: g.senderName,
            headline: g.headline,
            letterBody: g.letterBody,
            songTitle: g.songTitle,
            musicEnabled: g.musicEnabled,
            interactiveGameType: g.interactiveGameType,
            photos: g.photos || [],
            memoryCards: g.memoryCards || [],
            secretQuestion: {
              enabled: g.secretQuestion?.enabled ?? true,
              type: g.secretQuestion?.type || "mcq",
              prompt: g.secretQuestion?.prompt || "",
              options: g.secretQuestion?.options?.length
                ? g.secretQuestion.options
                : ["", "", "", ""],
              answer: g.secretQuestion?.answer || "",
              popupMode: g.secretQuestion?.popupMode || "mixed",
              popupWords: g.secretQuestion?.popupWords || [],
            },
            unlockAt: g.unlockAt ? new Date(g.unlockAt).toISOString().slice(0, 16) : "",
            password: "",
          });
          setBuyerEmail(g.creatorEmail || currentUser?.email || "");
        })
        .catch((err) => setErrorMsg(err.message))
        .finally(() => setLoading(false));
    } else if (slug) {
      apiRequest(`/templates/${slug}`)
        .then((data) => {
          const t = data.template;
          setTemplate(t);
          setForm({
            recipientName: t.defaultContent?.recipientName || "Maya",
            senderName: t.defaultContent?.senderName || "Aarav",
            headline: t.defaultContent?.headline || "Made just for you",
            letterBody: t.defaultContent?.letterBody || "",
            songTitle: t.defaultContent?.songTitle || "Our Song",
            musicEnabled: true,
            interactiveGameType: t.defaultContent?.interactiveGameType || "hearts",
            photos: t.defaultContent?.photos || [],
            memoryCards: t.defaultContent?.memoryCards || [],
            secretQuestion: {
              enabled: t.defaultContent?.secretQuestion?.enabled ?? false,
              type: t.defaultContent?.secretQuestion?.type || "mcq",
              prompt: t.defaultContent?.secretQuestion?.prompt || "",
              options: t.defaultContent?.secretQuestion?.options?.length
                ? t.defaultContent.secretQuestion.options
                : ["", "", "", ""],
              answer: t.defaultContent?.secretQuestion?.answer || "",
              popupMode: t.defaultContent?.secretQuestion?.popupMode || "mixed",
              popupWords: t.defaultContent?.secretQuestion?.popupWords || [],
            },
            unlockAt: "",
            password: "",
          });
        })
        .catch((err) => setErrorMsg(err.message))
        .finally(() => setLoading(false));
    }
  }, [slug, giftId]);

  const upsertDraft = async () => {
    setErrorMsg("");
    setStatusMsg("");
    const payload = {
      templateSlug: template.slug,
      recipientName: form.recipientName,
      senderName: form.senderName,
      headline: form.headline,
      letterBody: form.letterBody,
      songTitle: form.songTitle,
      musicEnabled: form.musicEnabled,
      interactiveGameType: form.interactiveGameType,
      photos: form.photos.filter((p) => p.url?.trim()),
      memoryCards: form.memoryCards.filter((c) => c.title?.trim() || c.caption?.trim()),
      secretQuestion: {
        ...form.secretQuestion,
        options: (form.secretQuestion?.options || []).map((o) => o.trim()).filter(Boolean),
        popupWords: (form.secretQuestion?.popupWords || []).map((w) => w.trim()).filter(Boolean),
      },
      unlockAt: form.unlockAt || null,
      password: form.password || undefined,
      creatorEmail: buyerEmail,
    };

    if (savedGiftId) {
      const data = await apiRequest(`/gifts/${savedGiftId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      return data.gift;
    }

    const data = await apiRequest("/gifts", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setSavedGiftId(data.gift._id);
    return data.gift;
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      const gift = await upsertDraft();
      setStatusMsg("Draft saved to MongoDB!");
      if (!giftId) {
        navigate(`/studio/edit/${gift._id}`, { replace: true });
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    apiRequest("/payments/config")
      .then((cfg) => setRazorpayConfig(cfg))
      .catch(() => {});
    apiRequest("/uploads/config")
      .then((cfg) => setR2Configured(Boolean(cfg.configured)))
      .catch(() => {});
    const syncAuth = () => {
      const user = getToken() ? getStoredUser() : null;
      setAuthUser(user);
      if (user?.email) {
        setBuyerEmail((prev) => prev || user.email);
      }
    };
    window.addEventListener("greet-auth-changed", syncAuth);
    return () => window.removeEventListener("greet-auth-changed", syncAuth);
  }, []);

  const handleInlineAuth = async (e) => {
    e.preventDefault();
    setAuthError("");
    if (authMode === "register" && authPassword !== authConfirmPassword) {
      setAuthError("Passwords do not match.");
      return;
    }
    setAuthLoading(true);
    try {
      const endpoint = authMode === "login" ? "/auth/login" : "/auth/register";
      const payload =
        authMode === "login"
          ? { username: authUsername, password: authPassword }
          : {
              username: authUsername,
              email: authEmail,
              password: authPassword,
              confirmPassword: authConfirmPassword,
            };
      const data = await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setAuthSession(data.token, data.user);
      setAuthUser(data.user);
      setBuyerEmail((prev) => prev || data.user.email);
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    setPublishing(true);
    setErrorMsg("");
    try {
      const draft = await upsertDraft();

      if (razorpayConfig.configured) {
        const sdkLoaded = await loadRazorpayScript();
        if (!sdkLoaded) {
          throw new Error("Could not load Razorpay Checkout SDK. Check your internet connection.");
        }

        const orderData = await apiRequest("/payments/create-order", {
          method: "POST",
          body: JSON.stringify({ giftId: draft._id, buyerEmail }),
        });

        if (orderData.alreadyPublished) {
          setPublishedGift(orderData.gift);
          setCheckoutOpen(false);
          setPublishing(false);
          return;
        }

        const rzp = new window.Razorpay({
          key: orderData.keyId,
          amount: orderData.amount,
          currency: orderData.currency || "INR",
          name: "wishSite",
          description: `${template.title} — Personalised Digital Gift`,
          order_id: orderData.orderId,
          prefill: {
            email: buyerEmail,
            name: form.senderName,
          },
          theme: {
            color: "#064E4B",
          },
          handler: async (response) => {
            try {
              const verified = await apiRequest("/payments/verify", {
                method: "POST",
                body: JSON.stringify({
                  giftId: draft._id,
                  buyerEmail,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                }),
              });
              setPublishedGift(verified.gift);
              setCheckoutOpen(false);
            } catch (err) {
              setErrorMsg(err.message);
            } finally {
              setPublishing(false);
            }
          },
          modal: {
            ondismiss: () => {
              setPublishing(false);
            },
          },
        });

        rzp.on("payment.failed", (resp) => {
          setErrorMsg(resp.error?.description || "Razorpay payment failed.");
          setPublishing(false);
        });

        rzp.open();
        return;
      }

      const res = await apiRequest(`/gifts/${draft._id}/publish`, {
        method: "POST",
        body: JSON.stringify({ buyerEmail }),
      });
      setPublishedGift(res.gift);
      setCheckoutOpen(false);
      setPublishing(false);
    } catch (err) {
      setErrorMsg(err.message);
      setPublishing(false);
    }
  };

  const shareUrl = publishedGift ? `${window.location.origin}/for/${publishedGift.slug}` : "";

  const handleCopy = () => {
    if (!shareUrl) return;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="h-[620px] animate-pulse rounded-3xl bg-[#E2ECEA]" />
      </div>
    );
  }

  if (!template) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <h1 className="text-2xl font-semibold">Template not available</h1>
        <p className="mt-2 text-sm text-[#4E6765]">{errorMsg}</p>
        <Link
          to="/templates"
          className="mt-6 inline-block rounded-full bg-[#064E4B] px-6 py-2.5 text-sm text-white"
        >
          Browse templates
        </Link>
      </div>
    );
  }

  const livePreviewGift = {
    templateSlug: template.slug,
    occasion: template.occasion,
    previewStyle: template.previewStyle,
    themeColor: template.themeColor,
    accentColor: template.accentColor,
    ...form,
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Top Studio Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D5E3E0] bg-white px-5 py-4 shadow-2xs">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#4E6765]">
            Studio · {template.occasion}
          </span>
          <h1 className="text-xl font-semibold text-[#064E4B]">{template.title}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#C6DBD6] bg-white px-4 py-2 text-xs font-medium text-[#064E4B] transition hover:bg-[#EAF4F1] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? "Saving..." : "Save draft"}</span>
          </button>

          <button
            type="button"
            onClick={() => setCheckoutOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#064E4B] px-5 py-2 text-xs font-medium text-white transition hover:bg-[#08635F]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FBBF24]" />
            <span>
              {publishedGift ? "Update / View Link" : `Publish · ₹${template.price ?? 99}`}
            </span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-800">
          {errorMsg}
        </div>
      )}

      {/* Published Share Card */}
      {publishedGift && (
        <div className="mb-8 flex flex-col items-center justify-between gap-6 rounded-3xl border border-emerald-200 bg-emerald-50/70 p-6 md:flex-row">
          <div>
            <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 font-mono text-[11px] font-medium text-emerald-800">
              Live &amp; never expires
            </span>
            <h2 className="mt-2 text-xl font-semibold text-[#064E4B]">
              Your gift for {publishedGift.recipientName} is ready!
            </h2>
            <p className="mt-1 font-mono text-xs text-[#4B5563]">{shareUrl}</p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#064E4B] px-4 py-2 text-xs font-medium text-white"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? "Copied!" : "Copy link"}</span>
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `I made a little digital gift for you: ${shareUrl}`,
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D1D5DB] bg-white px-4 py-2 text-xs font-medium text-[#064E4B]"
              >
                Share on WhatsApp
              </a>
              <Link
                to={`/for/${publishedGift.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D1D5DB] bg-white px-4 py-2 text-xs font-medium text-[#064E4B]"
              >
                <span>Open live page</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-3 shadow-xs">
            <QRCodeSVG value={shareUrl} size={108} />
          </div>
        </div>
      )}

      {/* Mobile Edit / Live Preview Switcher */}
      <div className="mb-4 flex rounded-full border border-[#D5E3E0] bg-white p-1 lg:hidden">
        <button
          type="button"
          onClick={() => setMobilePane("edit")}
          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-xs font-medium transition ${
            mobilePane === "edit" ? "bg-[#064E4B] text-white" : "text-[#4E6765]"
          }`}
        >
          <Pencil className="h-3.5 w-3.5" />
          <span>Customize</span>
        </button>
        <button
          type="button"
          onClick={() => setMobilePane("preview")}
          className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full py-2 text-xs font-medium transition ${
            mobilePane === "preview" ? "bg-[#064E4B] text-white" : "text-[#4E6765]"
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          <span>Live Preview</span>
        </button>
      </div>

      {/* Split Editor & Live Preview */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Form Controls */}
        <div
          className={`rounded-3xl border border-[#D5E3E0] bg-white p-6 shadow-xs lg:col-span-7 ${
            mobilePane === "preview" ? "hidden lg:block" : ""
          }`}
        >
          <div className="flex flex-wrap gap-2 border-b border-[#E2ECEA] pb-4">
            {[
              ["letter", "Letter & Names", 0],
              ["memories", "Photos & Notes", 2],
              ...(template?.previewStyle?.startsWith("three-room-") ||
              template?.slug?.startsWith("knock-") ||
              template?.slug?.startsWith("3d-")
                ? [["box", "3D Box & Question", 3]]
                : []),
              ["music", "Music & Game", 3],
              ["privacy", "Schedule & Lock", null],
            ].map(([key, label, targetPage]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setTab(key);
                  if (targetPage !== null) {
                    setPreviewLockMode("none");
                    setPreviewPage(targetPage);
                  } else if (form.unlockAt && new Date(form.unlockAt) > new Date()) {
                    setPreviewLockMode("schedule");
                  } else if (form.password) {
                    setPreviewLockMode("password");
                  }
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  tab === key
                    ? "bg-[#064E4B] text-white"
                    : "bg-[#EAF4F1] text-[#4E6765] hover:text-[#064E4B]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "letter" && (
            <div className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#0B2524]">
                    Recipient’s name
                  </label>
                  <input
                    type="text"
                    value={form.recipientName}
                    onFocus={() => {
                      setPreviewLockMode("none");
                      setPreviewPage(0);
                    }}
                    onChange={(e) => {
                      setPreviewLockMode("none");
                      setPreviewPage(0);
                      setForm({ ...form, recipientName: e.target.value });
                    }}
                    className="mt-1.5 w-full rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-3.5 py-2.5 text-sm focus:border-[#064E4B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#0B2524]">
                    Your name
                  </label>
                  <input
                    type="text"
                    value={form.senderName}
                    onFocus={() => {
                      setPreviewLockMode("none");
                      setPreviewPage(0);
                    }}
                    onChange={(e) => {
                      setPreviewLockMode("none");
                      setPreviewPage(0);
                      setForm({ ...form, senderName: e.target.value });
                    }}
                    className="mt-1.5 w-full rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-3.5 py-2.5 text-sm focus:border-[#064E4B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#0B2524]">
                  Cover headline
                </label>
                <input
                  type="text"
                  value={form.headline}
                  onFocus={() => {
                    setPreviewLockMode("none");
                    setPreviewPage(0);
                  }}
                  onChange={(e) => {
                    setPreviewLockMode("none");
                    setPreviewPage(0);
                    setForm({ ...form, headline: e.target.value });
                  }}
                  className="mt-1.5 w-full rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-3.5 py-2.5 text-sm focus:border-[#064E4B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#0B2524]">
                  Your letter
                </label>
                <textarea
                  rows={6}
                  value={form.letterBody}
                  onFocus={() => {
                    setPreviewLockMode("none");
                    setPreviewPage(1);
                  }}
                  onChange={(e) => {
                    setPreviewLockMode("none");
                    setPreviewPage(1);
                    setForm({ ...form, letterBody: e.target.value });
                  }}
                  className="mt-1.5 w-full rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-3.5 py-2.5 text-sm leading-relaxed focus:border-[#064E4B] focus:outline-none"
                />
              </div>
            </div>
          )}

          {tab === "memories" && (
            <div className="mt-5 space-y-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#4E6765]">
                    Photos
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#064E4B] px-3 py-1 text-xs font-medium text-white hover:bg-[#08635F]">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{uploadingPhoto ? "Uploading..." : "Upload photo"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingPhoto}
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setUploadingPhoto(true);
                          setErrorMsg("");
                          try {
                            let url = "";
                            if (r2Configured) {
                              const uploaded = await uploadImageFile(file);
                              url = uploaded.url;
                              setStatusMsg("Photo uploaded to Cloudflare R2!");
                            } else {
                              url = await compressImageToDataUrl(file);
                            }
                            setPreviewLockMode("none");
                            setPreviewPage(2);
                            setForm((prev) => ({
                              ...prev,
                              photos: [...prev.photos, { url, caption: "Our moment" }],
                            }));
                          } catch (err) {
                            setErrorMsg(err.message);
                          } finally {
                            setUploadingPhoto(false);
                            e.target.value = "";
                          }
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewLockMode("none");
                        setPreviewPage(2);
                        setForm({
                          ...form,
                          photos: [
                            ...form.photos,
                            {
                              url: SAMPLE_PHOTOS[form.photos.length % SAMPLE_PHOTOS.length],
                              caption: "A favourite memory",
                            },
                          ],
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-[#EAF4F1] px-3 py-1 text-xs font-medium text-[#064E4B]"
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      <span>Add sample</span>
                    </button>
                  </div>
                </div>

                <div className="mt-3 space-y-3">
                  {form.photos.map((photo, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 rounded-2xl border border-[#E2ECEA] bg-[#F7FAF9] p-3"
                    >
                      <img
                        src={photo.url}
                        alt=""
                        className="h-14 w-14 shrink-0 rounded-xl object-cover"
                      />
                      <div className="flex-1 space-y-2">
                        <input
                          type="url"
                          value={photo.url}
                          onFocus={() => {
                            setPreviewLockMode("none");
                            setPreviewPage(2);
                          }}
                          onChange={(e) => {
                            setPreviewLockMode("none");
                            setPreviewPage(2);
                            const next = [...form.photos];
                            next[idx] = { ...next[idx], url: e.target.value };
                            setForm({ ...form, photos: next });
                          }}
                          placeholder="Image URL"
                          className="w-full rounded-lg border border-[#C6DBD6] bg-white px-2.5 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={photo.caption}
                          onFocus={() => {
                            setPreviewLockMode("none");
                            setPreviewPage(2);
                          }}
                          onChange={(e) => {
                            setPreviewLockMode("none");
                            setPreviewPage(2);
                            const next = [...form.photos];
                            next[idx] = { ...next[idx], caption: e.target.value };
                            setForm({ ...form, photos: next });
                          }}
                          placeholder="Caption"
                          className="w-full rounded-lg border border-[#C6DBD6] bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            photos: form.photos.filter((_, i) => i !== idx),
                          })
                        }
                        className="p-1.5 text-[#64827F] hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#4E6765]">
                    Interactive Memory Notes
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewLockMode("none");
                      setPreviewPage(3);
                      setForm({
                        ...form,
                        memoryCards: [
                          ...form.memoryCards,
                          { title: "Another reason", caption: "Write a tiny inside joke..." },
                        ],
                      });
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-[#EAF4F1] px-3 py-1 text-xs font-medium text-[#064E4B]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add note</span>
                  </button>
                </div>

                <div className="mt-3 space-y-2.5">
                  {form.memoryCards.map((card, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 rounded-2xl border border-[#E2ECEA] bg-[#F7FAF9] p-3"
                    >
                      <div className="flex-1 space-y-2">
                        <input
                          type="text"
                          value={card.title}
                          onFocus={() => {
                            setPreviewLockMode("none");
                            setPreviewPage(3);
                          }}
                          onChange={(e) => {
                            setPreviewLockMode("none");
                            setPreviewPage(3);
                            const next = [...form.memoryCards];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setForm({ ...form, memoryCards: next });
                          }}
                          placeholder="Card title"
                          className="w-full rounded-lg border border-[#C6DBD6] bg-white px-2.5 py-1.5 text-xs font-medium"
                        />
                        <input
                          type="text"
                          value={card.caption}
                          onFocus={() => {
                            setPreviewLockMode("none");
                            setPreviewPage(3);
                          }}
                          onChange={(e) => {
                            setPreviewLockMode("none");
                            setPreviewPage(3);
                            const next = [...form.memoryCards];
                            next[idx] = { ...next[idx], caption: e.target.value };
                            setForm({ ...form, memoryCards: next });
                          }}
                          placeholder="Hidden message"
                          className="w-full rounded-lg border border-[#C6DBD6] bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            memoryCards: form.memoryCards.filter((_, i) => i !== idx),
                          })
                        }
                        className="p-1.5 text-[#64827F] hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "box" && (
            <div className="mt-5 space-y-5">
              <div className="rounded-2xl border border-[#D5E3E0] bg-[#F7FAF9] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#064E4B]">
                  Secret Gift Box Question
                </p>
                <p className="mt-1 text-xs text-[#4E6765]">
                  After knocking twice on the 3D door and entering the room, they must answer this personal question to unlock the gift box.
                </p>

                <div className="mt-3 flex gap-2">
                  {[
                    ["mcq", "Multiple Choice (MCQ)"],
                    ["text", "Type Secret Answer"],
                  ].map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setPreviewLockMode("none");
                        setPreviewPage(3);
                        setForm({
                          ...form,
                          secretQuestion: { ...form.secretQuestion, type: val },
                        });
                      }}
                      className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                        form.secretQuestion?.type === val
                          ? "border-[#064E4B] bg-[#064E4B] text-white"
                          : "border-[#C6DBD6] bg-white text-[#0B2524]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="mt-4">
                  <label className="block text-xs font-medium text-[#0B2524]">
                    Question only the two of you know
                  </label>
                  <input
                    type="text"
                    value={form.secretQuestion?.prompt || ""}
                    onFocus={() => {
                      setPreviewLockMode("none");
                      setPreviewPage(3);
                    }}
                    onChange={(e) => {
                      setPreviewLockMode("none");
                      setPreviewPage(3);
                      setForm({
                        ...form,
                        secretQuestion: {
                          ...form.secretQuestion,
                          enabled: true,
                          prompt: e.target.value,
                        },
                      });
                    }}
                    placeholder="e.g. What did we eat on our first rainy walk?"
                    className="mt-1.5 w-full rounded-xl border border-[#C6DBD6] bg-white px-3.5 py-2.5 text-sm focus:border-[#064E4B] focus:outline-none"
                  />
                </div>

                {form.secretQuestion?.type === "mcq" && (
                  <div className="mt-4">
                    <label className="block text-xs font-medium text-[#0B2524]">
                      MCQ Options (click &ldquo;Correct&rdquo; next to the right one)
                    </label>
                    <div className="mt-2 space-y-2">
                      {(form.secretQuestion?.options || ["", "", "", ""]).map((opt, idx) => {
                        const isCorrect =
                          opt.trim() &&
                          opt.trim().toLowerCase() ===
                            (form.secretQuestion?.answer || "").trim().toLowerCase();
                        return (
                          <div key={idx} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => {
                                const nextOpts = [...(form.secretQuestion?.options || [])];
                                const oldVal = nextOpts[idx];
                                nextOpts[idx] = e.target.value;
                                const updated = {
                                  ...form.secretQuestion,
                                  options: nextOpts,
                                };
                                if (
                                  oldVal &&
                                  oldVal.trim().toLowerCase() ===
                                    (form.secretQuestion?.answer || "").trim().toLowerCase()
                                ) {
                                  updated.answer = e.target.value;
                                }
                                setForm({ ...form, secretQuestion: updated });
                              }}
                              placeholder={`Option ${idx + 1}`}
                              className="flex-1 rounded-xl border border-[#C6DBD6] bg-white px-3 py-2 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setForm({
                                  ...form,
                                  secretQuestion: {
                                    ...form.secretQuestion,
                                    answer: opt,
                                  },
                                })
                              }
                              className={`rounded-lg px-2.5 py-2 text-[11px] font-medium transition ${
                                isCorrect
                                  ? "bg-[#D98A16] text-white"
                                  : "border border-[#C6DBD6] bg-white text-[#4E6765] hover:border-[#064E4B]"
                              }`}
                            >
                              {isCorrect ? "Correct ✓" : "Set correct"}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {form.secretQuestion?.type === "text" && (
                  <div className="mt-4">
                    <label className="block text-xs font-medium text-[#0B2524]">
                      Exact secret answer (case-insensitive)
                    </label>
                    <input
                      type="text"
                      value={form.secretQuestion?.answer || ""}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          secretQuestion: {
                            ...form.secretQuestion,
                            answer: e.target.value,
                          },
                        })
                      }
                      placeholder="e.g. Maggi at 2am"
                      className="mt-1.5 w-full rounded-xl border border-[#C6DBD6] bg-white px-3.5 py-2 text-sm"
                    />
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-[#D5E3E0] bg-[#F7FAF9] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#064E4B]">
                  What pops out when the 3D box opens?
                </p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[
                    ["mixed", "Words + Photos"],
                    ["words", "Words Only"],
                    ["photos", "Photos Only"],
                  ].map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        setPreviewLockMode("none");
                        setPreviewPage(4);
                        setForm({
                          ...form,
                          secretQuestion: {
                            ...form.secretQuestion,
                            popupMode: mode,
                          },
                        });
                      }}
                      className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                        (form.secretQuestion?.popupMode || "mixed") === mode
                          ? "border-[#064E4B] bg-[#064E4B] text-white"
                          : "border-[#C6DBD6] bg-white text-[#0B2524]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="mt-4">
                  <label className="block text-xs font-medium text-[#0B2524]">
                    Pop-up phrases (one per line — e.g. &ldquo;I&apos;m really sorry 🥺&rdquo;, &ldquo;Forgive me?&rdquo;)
                  </label>
                  <textarea
                    rows={5}
                    value={(form.secretQuestion?.popupWords || []).join("\n")}
                    onFocus={() => {
                      setPreviewLockMode("none");
                      setPreviewPage(4);
                    }}
                    onChange={(e) => {
                      setPreviewLockMode("none");
                      setPreviewPage(4);
                      setForm({
                        ...form,
                        secretQuestion: {
                          ...form.secretQuestion,
                          popupWords: e.target.value.split("\n"),
                        },
                      });
                    }}
                    placeholder={"I'm really sorry 🥺\nPlease forgive me\nI miss your smile"}
                    className="mt-1.5 w-full rounded-xl border border-[#C6DBD6] bg-white px-3.5 py-2.5 text-sm leading-relaxed focus:border-[#064E4B] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {tab === "music" && (
            <div className="mt-5 space-y-5">
              <div className="rounded-2xl border border-[#E2ECEA] bg-[#F7FAF9] p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Music className="h-4 w-4 text-[#D98A16]" />
                    <span className="text-sm font-medium">Background song player</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={form.musicEnabled}
                    onChange={(e) => setForm({ ...form, musicEnabled: e.target.checked })}
                    className="h-4 w-4 accent-[#064E4B]"
                  />
                </div>
                <input
                  type="text"
                  value={form.songTitle}
                  onChange={(e) => setForm({ ...form, songTitle: e.target.value })}
                  placeholder="Song label (e.g. Yellow — Acoustic)"
                  className="mt-3 w-full rounded-xl border border-[#C6DBD6] bg-white px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#0B2524]">
                  Interactive mini-game
                </label>
                <div className="mt-2 grid grid-cols-2 gap-2.5">
                  {[
                    ["candles", "Birthday candles"],
                    ["hearts", "Tap & collect hearts"],
                    ["reasons", "Flip memory notes"],
                    ["apology", "White flag truce"],
                  ].map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setPreviewLockMode("none");
                        setPreviewPage(3);
                        setForm({ ...form, interactiveGameType: val });
                      }}
                      className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition ${
                        form.interactiveGameType === val
                          ? "border-[#064E4B] bg-[#064E4B] text-white"
                          : "border-[#C6DBD6] bg-[#F7FAF9] text-[#0B2524]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "privacy" && (
            <div className="mt-5 space-y-5">
              <div>
                <label className="block text-xs font-medium text-[#0B2524]">
                  Schedule unlock date &amp; time (optional)
                </label>
                <input
                  type="datetime-local"
                  value={form.unlockAt}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm({ ...form, unlockAt: val });
                    if (val && new Date(val) > new Date()) {
                      setPreviewLockMode("schedule");
                    } else {
                      setPreviewLockMode("none");
                    }
                  }}
                  className="mt-1.5 w-full rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-3.5 py-2.5 text-sm"
                />
                <p className="mt-1.5 text-xs text-[#4E6765]">
                  Leave blank to unlock immediately, or pick midnight for a live countdown reveal.
                </p>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-[#0B2524]">
                  <Lock className="h-3.5 w-3.5" />
                  <span>Secret passcode (optional)</span>
                </label>
                <input
                  type="text"
                  value={form.password}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm({ ...form, password: val });
                    if (val.trim()) {
                      setPreviewLockMode("password");
                    } else {
                      setPreviewLockMode("none");
                    }
                  }}
                  placeholder="e.g. our anniversary date or inside joke"
                  className="mt-1.5 w-full rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPreviewLockMode("none")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
                    previewLockMode === "none"
                      ? "bg-[#064E4B] text-white"
                      : "bg-[#EAF4F1] text-[#0B2524]"
                  }`}
                >
                  Show unlocked gift
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewLockMode("schedule")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
                    previewLockMode === "schedule"
                      ? "bg-[#064E4B] text-white"
                      : "bg-[#EAF4F1] text-[#0B2524]"
                  }`}
                >
                  Preview countdown lock
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewLockMode("password")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
                    previewLockMode === "password"
                      ? "bg-[#064E4B] text-white"
                      : "bg-[#EAF4F1] text-[#0B2524]"
                  }`}
                >
                  Preview passcode gate
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Live Phone Preview */}
        <div
          className={`lg:col-span-5 ${
            mobilePane === "edit" ? "hidden lg:block" : ""
          }`}
        >
          <div className="sticky top-20">
            <div className="mb-3 flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                <span className="font-mono text-xs text-[#4E6765]">
                  Live preview · syncs as you edit
                </span>
              </div>
              {previewLockMode !== "none" && (
                <button
                  type="button"
                  onClick={() => setPreviewLockMode("none")}
                  className="font-mono text-[11px] font-medium text-[#D98A16] underline"
                >
                  Exit lock view
                </button>
              )}
            </div>

            {/* Quick Section Switcher */}
            <div className="mb-3 flex flex-wrap justify-center gap-1.5">
              {PREVIEW_STEPS.map((s) => (
                <button
                  key={s.idx}
                  type="button"
                  onClick={() => {
                    setPreviewLockMode("none");
                    setPreviewPage(s.idx);
                  }}
                  className={`rounded-full px-3 py-1 font-mono text-[11px] transition ${
                    previewLockMode === "none" && previewPage === s.idx
                      ? "bg-[#064E4B] text-white"
                      : "border border-[#D5E3E0] bg-white text-[#4E6765] hover:text-[#064E4B]"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Phone Bezel */}
            <div className="mx-auto max-w-[390px] rounded-[2.6rem] border-[6px] border-[#064E4B] bg-[#064E4B] p-1.5 shadow-2xl">
              <div className="mb-1.5 flex items-center justify-between px-4 pt-1 text-[10px] font-mono text-zinc-400">
                <span>9:41</span>
                <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-[10px] text-zinc-300">
                  wishsite.to/for/{(form.recipientName || "you").toLowerCase().replace(/[^a-z0-9]+/g, "-")}
                </span>
                <span>100%</span>
              </div>

              {previewLockMode === "schedule" ? (
                <div
                  className="flex h-[600px] flex-col items-center justify-center rounded-[2rem] p-7 text-center"
                  style={{ backgroundColor: template.themeColor || "#FFF3D6" }}
                >
                  <Clock
                    className="h-9 w-9"
                    style={{ color: template.accentColor || "#D98A16" }}
                  />
                  <p className="mt-4 font-mono text-[11px] uppercase tracking-widest text-[#4E6765]">
                    Scheduled surprise for {form.recipientName || "You"}
                  </p>
                  <h3 className="mt-2 font-serif text-3xl italic text-[#064E4B]">
                    Almost time to open.
                  </h3>
                  <p className="mt-2 text-xs text-[#4E6765]">
                    {form.unlockAt
                      ? `Unlocks ${new Date(form.unlockAt).toLocaleString()}`
                      : "Pick a future date & time to enable countdown."}
                  </p>
                  <button
                    type="button"
                    onClick={() => setPreviewLockMode("none")}
                    className="mt-6 rounded-full bg-[#064E4B] px-5 py-2 text-xs font-medium text-white"
                  >
                    Preview inside gift
                  </button>
                </div>
              ) : previewLockMode === "password" ? (
                <div className="flex h-[600px] flex-col items-center justify-center rounded-[2rem] bg-white p-7 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF4F1]">
                    <Lock className="h-6 w-6 text-[#D98A16]" />
                  </div>
                  <h3 className="mt-4 font-serif text-3xl italic text-[#064E4B]">
                    Private gift for {form.recipientName || "You"}
                  </h3>
                  <p className="mt-2 text-xs text-[#4E6765]">
                    {form.password
                      ? `Protected with passcode (${form.password.length} chars)`
                      : "Enter a passcode on the left to lock this link."}
                  </p>
                  <button
                    type="button"
                    onClick={() => setPreviewLockMode("none")}
                    className="mt-6 rounded-full bg-[#064E4B] px-5 py-2 text-xs font-medium text-white"
                  >
                    Preview inside gift
                  </button>
                </div>
              ) : (
                <GiftExperience
                  gift={livePreviewGift}
                  compact
                  activePage={previewPage}
                  onPageChange={setPreviewPage}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Simulated One-Time Checkout Modal */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl border border-[#D5E3E0] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-wider text-[#D98A16]">
                One-time publish
              </span>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                className="rounded-full p-1 hover:bg-[#EAF4F1]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h2 className="mt-2 text-2xl font-semibold text-[#064E4B]">
              {authUser ? "Make it live forever" : "Sign in to publish"}
            </h2>
            <p className="mt-1 text-xs text-[#4E6765]">
              {authUser
                ? `Pay ₹${template.price ?? 99} once. No subscription. Editable for 7 days after publishing.`
                : "Your customizations are saved right here. Sign in or create a free account to complete your purchase."}
            </p>

            {!authUser ? (
              <form onSubmit={handleInlineAuth} className="mt-5 space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#0B2524]">Username</label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={authUsername}
                    onChange={(e) => setAuthUsername(e.target.value)}
                    placeholder="rohan"
                    className="mt-1 w-full rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-3.5 py-2.5 text-sm"
                  />
                </div>

                {authMode === "register" && (
                  <div>
                    <label className="block text-xs font-medium text-[#0B2524]">Email</label>
                    <input
                      type="email"
                      required
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1 w-full rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#0B2524]">Password</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="mt-1 w-full rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-3.5 py-2.5 text-sm"
                  />
                </div>

                {authMode === "register" && (
                  <div>
                    <label className="block text-xs font-medium text-[#0B2524]">
                      Confirm password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={authConfirmPassword}
                      onChange={(e) => setAuthConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="mt-1 w-full rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                )}

                {authError && <p className="text-xs text-rose-600">{authError}</p>}

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full rounded-full bg-[#064E4B] py-3 text-sm font-medium text-white transition hover:bg-[#08635F] disabled:opacity-60"
                >
                  {authLoading
                    ? "Please wait..."
                    : authMode === "login"
                      ? "Sign in & Continue to Pay"
                      : "Sign up & Continue to Pay"}
                </button>

                <p className="pt-1 text-center text-xs text-[#4E6765]">
                  {authMode === "login" ? (
                    <>
                      New here?{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setAuthError("");
                          setAuthMode("register");
                        }}
                        className="font-semibold text-[#064E4B] underline"
                      >
                        Sign up
                      </button>
                    </>
                  ) : (
                    <>
                      Already have an account?{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setAuthError("");
                          setAuthMode("login");
                        }}
                        className="font-semibold text-[#064E4B] underline"
                      >
                        Sign in
                      </button>
                    </>
                  )}
                </p>
              </form>
            ) : (
              <form onSubmit={handlePublish} className="mt-5 space-y-4">
                <div className="flex items-center justify-between rounded-xl bg-[#F8F6F2] px-3.5 py-2 text-xs">
                  <span className="text-[#4E6765]">
                    Signed in as <strong className="text-[#064E4B]">{authUser.email}</strong>
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#0B2524]">
                    Your email (for receipt &amp; editing link)
                  </label>
                  <input
                    type="email"
                    required
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-xl border border-[#C6DBD6] bg-[#F7FAF9] px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="rounded-2xl bg-[#EAF4F1] p-4 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#4E6765]">{template.title}</span>
                    <span className="font-mono font-semibold">₹{template.price ?? 99}</span>
                  </div>
                  <div className="mt-1.5 flex justify-between text-[#4E6765]">
                    <span>Link hosting</span>
                    <span className="font-mono">Forever</span>
                  </div>
                  <div className="mt-1.5 flex justify-between text-[#4E6765]">
                    <span>Payment gateway</span>
                    <span className="font-mono font-medium text-[#064E4B]">
                      {razorpayConfig.configured ? "Razorpay" : "Demo (keys not set)"}
                    </span>
                  </div>
                </div>

                {!razorpayConfig.configured && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-900">
                    Add <code className="font-mono">RAZORPAY_KEY_ID</code> and{" "}
                    <code className="font-mono">RAZORPAY_KEY_SECRET</code> in{" "}
                    <code className="font-mono">backend/.env</code> to enable live Razorpay checkout.
                  </div>
                )}

                <button
                  type="submit"
                  disabled={publishing}
                  className="w-full rounded-full bg-[#064E4B] py-3 text-sm font-medium text-white transition hover:bg-[#08635F] disabled:opacity-60"
                >
                  {publishing
                    ? "Opening checkout..."
                    : razorpayConfig.configured
                      ? `Pay ₹${template.price ?? 99} with Razorpay`
                      : `Publish in Demo Mode (₹${template.price ?? 99})`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
