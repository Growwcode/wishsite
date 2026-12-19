import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import GiftExperience from "../components/GiftExperience";
import { apiRequest } from "../lib/api";

export default function PreviewPage() {
  const { slug } = useParams();
  const [template, setTemplate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    apiRequest(`/templates/${slug}`)
      .then((data) => setTemplate(data.template))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1220] p-4">
        <div className="h-[580px] w-full max-w-md animate-pulse rounded-[2rem] bg-white/10" />
      </div>
    );
  }

  if (error || !template) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7FAF9] px-4 text-center">
        <h1 className="text-2xl font-semibold">Template not found</h1>
        <p className="mt-2 text-sm text-[#4E6765]">{error}</p>
        <Link
          to="/templates"
          className="mt-6 inline-block rounded-full bg-[#064E4B] px-6 py-2.5 text-sm text-white"
        >
          Back to templates
        </Link>
      </div>
    );
  }

  const demoGift = {
    templateSlug: template.slug,
    occasion: template.occasion,
    previewStyle: template.previewStyle,
    themeColor: template.themeColor,
    accentColor: template.accentColor,
    recipientName: template.defaultContent?.recipientName,
    senderName: template.defaultContent?.senderName,
    headline: template.defaultContent?.headline,
    letterBody: template.defaultContent?.letterBody,
    songTitle: template.defaultContent?.songTitle,
    interactiveGameType: template.defaultContent?.interactiveGameType,
    photos: template.defaultContent?.photos || [],
    memoryCards: template.defaultContent?.memoryCards || [],
    secretQuestion: template.defaultContent?.secretQuestion,
    musicEnabled: true,
  };

  return (
    <div className="relative min-h-screen w-full">
      {/* Subtle Floating Action Pill — No Store Navbar or Footer */}
      <div className="fixed right-4 top-14 z-50 flex items-center gap-1.5 rounded-full border border-white/20 bg-black/75 px-2.5 py-1.5 text-xs text-white shadow-xl backdrop-blur-md">
        <Link
          to="/templates"
          className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-white/80 transition hover:bg-white/10 hover:text-white"
          title="Back to templates"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Exit demo</span>
        </Link>
        <span className="h-3 w-px bg-white/20" />
        <Link
          to={`/studio/${template.slug}`}
          className="inline-flex items-center gap-1 rounded-full bg-[#0D8A82] px-3 py-1 font-medium text-white transition hover:bg-[#064E4B]"
        >
          <span>Use template · ₹{template.price}</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-[#FDE68A]" />
        </Link>
      </div>

      <GiftExperience gift={demoGift} standalone />
    </div>
  );
}
