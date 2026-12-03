import Image from "next/image";
import Link from "next/link";

export type CardCollege = {
  slug: string;
  name: string;
  stream_key: string;
  programme: string;
  campus_location: string;
  region_label: string;
  fee_label: string;
  admission_routes: string[];
  logo: string | null;
  listing_number: number;
};

const streamStyle: Record<string, { label: string; cls: string }> = {
  btech: { label: "Engineering", cls: "bg-navy-50 text-navy-700 border-navy-100" },
  mba: { label: "Management", cls: "bg-brand-50 text-brand-700 border-brand-100" },
  law: { label: "Law", cls: "bg-emerald-50 text-emerald-700 border-emerald-100" },
};

function initials(name: string) {
  return name
    .replace(/\(.*?\)/g, "")
    .split(/\s+/)
    .filter((w) => /^[A-Z]/.test(w) && !["of", "and", "&"].includes(w))
    .slice(0, 3)
    .map((w) => w[0])
    .join("");
}

export default function CollegeCard({ c }: { c: CardCollege }) {
  const s = streamStyle[c.stream_key] ?? streamStyle.btech;
  return (
    <article className="group card relative flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-navy-200 hover:shadow-lg hover:shadow-navy-900/5">
      <div className="flex items-start gap-3">
        <div className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-white">
          {c.logo ? (
            <Image src={c.logo} alt="" width={56} height={56} unoptimized={c.logo.endsWith(".svg")} className="h-11 w-11 object-contain" />
          ) : (
            <span className="text-sm font-extrabold text-navy-700">{initials(c.name)}</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 font-bold leading-snug text-navy-950">
            <Link href={`/colleges/${c.slug}`} className="after:absolute after:inset-0 focus:outline-none">
              {c.name}
            </Link>
          </h3>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted">
            <PinIcon /> {c.campus_location}
          </p>
        </div>
        <span className="rounded-lg bg-navy-700 px-2 py-1 text-[11px] font-bold text-white">#{c.listing_number}</span>
      </div>

      <div className="mt-4 rounded-xl bg-soft px-3.5 py-2.5">
        <p className="text-[11px] font-semibold tracking-wide text-muted uppercase">Previous-cycle fee (2026)</p>
        <p className="mt-0.5 font-bold text-navy-900">{c.fee_label}</p>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${s.cls}`}>{s.label}</span>
        {c.admission_routes.slice(0, 3).map((r) => (
          <span key={r} className="rounded-full border border-line px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
            {r}
          </span>
        ))}
      </div>

      <div className="mt-auto pt-5">
        <span className="flex w-full items-center justify-center gap-1 rounded-xl border border-navy-200 py-2.5 text-sm font-semibold text-navy-700 transition group-hover:border-navy-700 group-hover:bg-navy-700 group-hover:text-white">
          Explore College →
        </span>
      </div>
    </article>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M12 21s-7-6.1-7-11a7 7 0 1114 0c0 4.9-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}
