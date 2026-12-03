export type FaqItem = { q: string; a: string };

export default function Faq({ items, title = "Questions families ask" }: { items: FaqItem[]; title?: string }) {
  if (!items?.length) return null;
  return (
    <div>
      {title && <h2 className="mb-6 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">{title}</h2>}
      <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
        {items.map((f) => (
          <details key={f.q} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-navy-900 hover:bg-soft [&::-webkit-details-marker]:hidden">
              {f.q}
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-navy-50 text-navy-700 transition group-open:rotate-45">
                +
              </span>
            </summary>
            <div className="px-5 pb-5 text-sm leading-7 text-slate-600">{f.a}</div>
          </details>
        ))}
      </div>
    </div>
  );
}
