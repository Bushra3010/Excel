import Link from "next/link";
import HeroBanner from "./HeroBanner";

/** Page header: breadcrumbs, then a picture banner carrying the page title, then any intro text. */
export default function PageHero({
  eyebrow,
  title,
  lead,
  meta,
  crumbs,
  images,
  logo,
  children,
}: {
  eyebrow?: string;
  title: string;
  lead?: string[];
  meta?: string;
  crumbs?: { label: string; href?: string }[];
  images: string[];
  logo?: string | null;
  children?: React.ReactNode;
}) {
  // A short first line rides on the banner; longer intro text goes underneath it.
  const short = lead?.[0] && lead[0].length <= 120 ? lead[0] : undefined;
  const rest = (short ? lead?.slice(1) : lead) ?? [];

  return (
    <section className="border-b border-line bg-white">
      <div className="container-x pt-4 pb-8 sm:pt-6 sm:pb-10">
        {crumbs && (
          <nav aria-label="Breadcrumb" className="mb-3 truncate text-xs text-muted sm:mb-4 sm:text-sm">
            {crumbs.map((c, i) => (
              <span key={i}>
                {i > 0 && <span className="mx-1.5 sm:mx-2">/</span>}
                {c.href ? <Link href={c.href} className="hover:text-navy-700">{c.label}</Link> : <span className="text-navy-800">{c.label}</span>}
              </span>
            ))}
          </nav>
        )}
        <HeroBanner
          as="h1"
          size="md"
          logo={logo}
          slides={images.map((src) => ({ src, alt: "", tag: eyebrow, title, sub: short }))}
        />
        {rest.map((l) => (
          <p key={l} className="mt-5 max-w-4xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">{l}</p>
        ))}
        {meta && <p className="mt-4 text-sm text-muted" dangerouslySetInnerHTML={{ __html: meta.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a class="font-semibold text-navy-600 hover:underline" href="$2">$1</a>') }} />}
        {children}
      </div>
    </section>
  );
}
