import { getSettings } from "@/lib/store";

export default async function Ticker() {
  const { tickerItems } = await getSettings();
  if (!tickerItems.length) return null;
  const items = [...tickerItems, ...tickerItems];
  return (
    <div className="overflow-hidden bg-navy-800 text-white" aria-label="Announcements">
      <div className="flex w-max animate-marquee gap-10 py-2 text-xs font-medium sm:text-sm">
        {items.map((t, i) => (
          <span key={i} className="flex items-center gap-3 whitespace-nowrap" aria-hidden={i >= tickerItems.length}>
            <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
