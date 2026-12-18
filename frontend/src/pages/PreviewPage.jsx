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
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="h-[600px] animate-pulse rounded-[2rem] bg-[#E2ECEA]" />
      </div>
    );
  }

  if (error || !template) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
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
    musicEnabled: true,
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#D5E3E0] bg-white px-5 py-4 shadow-2xs">
        <div className="flex items-center gap-3">
          <Link
            to="/templates"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D5E3E0] text-[#064E4B] hover:bg-[#EAF4F1]"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <span className="font-mono text-[11px] text-[#4E6765]">
              Live preview · {template.occasion}
            </span>
            <h1 className="text-lg font-semibold text-[#0B2524]">{template.title}</h1>
          </div>
        </div>

        <Link
          to={`/studio/${template.slug}`}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#064E4B] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#08635F]"
        >
          <span>Make it yours · ₹{template.price}</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mx-auto max-w-md">
        <GiftExperience gift={demoGift} />
      </div>
    </div>
  );
}
