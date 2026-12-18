import { ArrowUpRight, Eye, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import TemplatePreviewVisual from "./TemplatePreviewVisual";

export default function TemplateCard({ template, onQuickPreview }) {
  return (
    <div className="group flex flex-col justify-between rounded-[1.75rem] border border-[#D5E3E0] bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-[#94C4BA] hover:shadow-xl">
      <div>
        {onQuickPreview ? (
          <button
            type="button"
            onClick={() => onQuickPreview(template)}
            className="relative block w-full text-left focus:outline-none"
          >
            <TemplatePreviewVisual template={template} />
            <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center opacity-0 transition duration-300 group-hover:opacity-100">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#064E4B]/95 px-3.5 py-1.5 text-[11px] font-medium text-white shadow-lg backdrop-blur-xs">
                <Eye className="h-3.5 w-3.5 text-[#FBBF24]" />
                <span>Quick live demo</span>
              </span>
            </div>
          </button>
        ) : (
          <Link to={`/preview/${template.slug}`} className="relative block">
            <TemplatePreviewVisual template={template} />
            <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center opacity-0 transition duration-300 group-hover:opacity-100">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#064E4B]/95 px-3.5 py-1.5 text-[11px] font-medium text-white shadow-lg backdrop-blur-xs">
                <Eye className="h-3.5 w-3.5 text-[#FBBF24]" />
                <span>Preview interactive page</span>
              </span>
            </div>
          </Link>
        )}

        <div className="mt-4 px-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {template.isNewTemplate && (
                <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#92400E]">
                  New
                </span>
              )}
              <span className="font-mono text-xs text-[#4E6765]">{template.occasion}</span>
            </div>
            <span className="rounded-full bg-[#EAF4F1] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#064E4B]">
              ₹{template.price} once
            </span>
          </div>

          <h3 className="mt-2.5 text-xl font-semibold tracking-tight text-[#0B2524]">
            {template.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#4E6765]">
            {template.tagline}
          </p>
          <div className="mt-3 flex items-center gap-3 font-mono text-[11px] text-[#64827F]">
            <span>{template.pagesCount} pages</span>
            <span>·</span>
            <span>{template.gamesCount} interactive moments</span>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2 px-1 pb-1">
        <Link
          to={`/studio/${template.slug}`}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#064E4B] px-4 py-3 text-xs font-medium text-white shadow-xs transition hover:bg-[#08635F]"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#FBBF24]" />
          <span>Make it yours</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-[#FDE68A]" />
        </Link>
        {onQuickPreview ? (
          <button
            type="button"
            onClick={() => onQuickPreview(template)}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#C6DBD6] px-4 py-3 text-xs font-medium text-[#064E4B] transition hover:bg-[#EAF4F1]"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Demo</span>
          </button>
        ) : (
          <Link
            to={`/preview/${template.slug}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#C6DBD6] px-4 py-3 text-xs font-medium text-[#064E4B] transition hover:bg-[#EAF4F1]"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Demo</span>
          </Link>
        )}
      </div>
    </div>
  );
}
