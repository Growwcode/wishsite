import { ArrowUpRight, Eye, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import TemplatePreviewVisual from "./TemplatePreviewVisual";

export default function TemplateCard({ template }) {
  return (
    <div className="group flex flex-col justify-between rounded-[1.75rem] border border-[#E7DFD5] bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-[#D6C8B8] hover:shadow-xl">
      <div>
        <Link to={`/preview/${template.slug}`} className="relative block">
          <TemplatePreviewVisual template={template} />
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center opacity-0 transition duration-300 group-hover:opacity-100">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1917]/90 px-3.5 py-1.5 text-[11px] font-medium text-white shadow-lg backdrop-blur-xs">
              <Eye className="h-3.5 w-3.5 text-[#FF8FA3]" />
              <span>Preview interactive page</span>
            </span>
          </div>
        </Link>

        <div className="mt-4 px-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {template.isNewTemplate && (
                <span className="rounded-full bg-[#FFE8EE] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#C93B54]">
                  New
                </span>
              )}
              <span className="font-mono text-xs text-[#6B625B]">{template.occasion}</span>
            </div>
            <span className="rounded-full bg-[#F5EFE6] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#1C1917]">
              ₹{template.price} once
            </span>
          </div>

          <h3 className="mt-2.5 text-xl font-semibold tracking-tight text-[#1C1917]">
            {template.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#6B625B]">
            {template.tagline}
          </p>
          <div className="mt-3 flex items-center gap-3 font-mono text-[11px] text-[#8B8178]">
            <span>{template.pagesCount} pages</span>
            <span>·</span>
            <span>{template.gamesCount} interactive moments</span>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2 px-1 pb-1">
        <Link
          to={`/studio/${template.slug}`}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#1C1917] px-4 py-3 text-xs font-medium text-white shadow-xs transition hover:bg-[#332E2A]"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#FF8FA3]" />
          <span>Make it yours</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
        <Link
          to={`/preview/${template.slug}`}
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#DFD5C9] px-4 py-3 text-xs font-medium text-[#1C1917] transition hover:bg-[#F5EFE6]"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>Demo</span>
        </Link>
      </div>
    </div>
  );
}
