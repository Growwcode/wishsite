export default function FaqPage() {
  const items = [
    {
      q: "Can I try editing a template before paying?",
      a: "Yes! Every template is completely free to customize and preview. You only pay ₹99 once when you're ready to publish the live shareable link.",
    },
    {
      q: "Does my gift link expire?",
      a: "Never. Once published, your private gift link stays active permanently so they can revisit it anytime.",
    },
    {
      q: "Can I edit the page after publishing?",
      a: "Yes, you can update your letter, photos, and memories for up to 7 days after your gift goes live.",
    },
    {
      q: "Can I schedule it for midnight?",
      a: "Yes! In the Studio's Schedule & Lock tab, pick the exact date and time. Until then, anyone opening the link sees a live countdown timer.",
    },
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <span className="font-mono text-xs uppercase tracking-wider text-[#E14B65]">FAQ</span>
      <h1 className="mt-2 font-serif text-4xl italic text-[#1C1917]">
        Questions, answered.
      </h1>

      <div className="mt-10 space-y-4">
        {items.map((item) => (
          <div
            key={item.q}
            className="rounded-3xl border border-[#E7DFD5] bg-white p-6 shadow-2xs"
          >
            <h2 className="text-base font-semibold text-[#1C1917]">{item.q}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#6B625B]">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
