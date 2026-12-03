import Link from "next/link";

export default function PageHero({
  eyebrow,
  title,
  lead,
  meta,
  crumbs,
  children,
}: {
  eyebrow?: string;
  title: string;
  lead?: string[];
  meta?: string;
  crumbs?: { label: string; href?: string }[];
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-gradient-to-b from-navy-50 to-white">
      <div className="bg-grid absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden />
      <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-200/40 blur-3xl" aria-hidden />
      <div className="container-x relative animate-slide-up py-14 sm:py-20">
        {crumbs && (
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
            {crumbs.map((c, i) => (
              <span key={i}>
                {i > 0 && <span className="mx-2">/</span>}
                {c.href ? <Link href={c.href} className="hover:text-navy-700">{c.label}</Link> : <span className="text-navy-800">{c.label}</span>}
              </span>
            ))}
          </nav>
        )}
        {eyebrow && (
          <span className="inline-flex items-center gap-2 rounded-full border border-navy-100 bg-white px-3.5 py-1.5 text-xs font-bold tracking-wide text-navy-700 uppercase shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
            {eyebrow}
          </span>
        )}
        <h1 className="mt-5 max-w-4xl text-4xl font-extrabold tracking-tight text-navy-950 sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        <div className="mt-5 h-1 w-16 rounded-full bg-brand-500" />
        {lead?.map((l) => (
          <p key={l} className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">{l}</p>
        ))}
        {meta && <p className="mt-4 text-sm text-muted" dangerouslySetInnerHTML={{ __html: meta.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a class="font-semibold text-navy-600 hover:underline" href="$2">$1</a>') }} />}
        {children}
      </div>
    </section>
  );
}
