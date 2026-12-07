"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

export type BannerSlide = {
  src: string;
  alt: string;
  tag?: string;
  title: string;
  sub?: string;
  cta?: string;
  href?: string;
};

const DURATION = 5500;

/**
 * Picture banner carousel. Photos are shown clean (no dark wash or shadow);
 * the words sit on a solid blue panel so they always read.
 * `as="h1"` makes the slide title the page's main heading.
 */
export default function HeroBanner({
  slides,
  as = "h2",
  logo,
  size = "lg",
}: {
  slides: BannerSlide[];
  as?: "h1" | "h2";
  logo?: string | null;
  size?: "lg" | "md";
}) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const many = slides.length > 1;
  const go = useCallback((n: number) => setI((n + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (paused || !many) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => go(i + 1), DURATION);
    return () => clearTimeout(t);
  }, [i, paused, go, many]);

  // Phones: a swipeable row of cards. Keep it in step with `i` both ways.
  const rail = useRef<HTMLDivElement>(null);
  const cardIndex = () => {
    const el = rail.current;
    const card = el?.firstElementChild as HTMLElement | null;
    return el && card ? Math.round(el.scrollLeft / (card.offsetWidth + 12)) : 0;
  };
  useEffect(() => {
    const el = rail.current;
    const card = el?.children[i] as HTMLElement | undefined;
    if (!el || !card || el.offsetParent === null || cardIndex() === i) return;
    el.scrollTo({ left: card.offsetLeft - el.offsetLeft - 16, behavior: "smooth" });
  }, [i]);

  const s = slides[i];
  const Title = as;
  const height = size === "lg" ? "lg:h-[min(30rem,62vh)]" : "lg:h-[min(24rem,52vh)]";

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      {/* PHONES: swipeable photo cards, the next one peeking in */}
      <div className="sm:hidden">
        {as === "h1" && <Title className="sr-only">{slides[0]?.title}</Title>}
        <div
          ref={rail}
          onScroll={() => {
            const n = cardIndex();
            if (n !== i) setI(n);
          }}
          onTouchStart={() => setPaused(true)}
          className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-roledescription={many ? "carousel" : undefined}
        >
          {slides.map((sl, n) => {
            const body = (
              <>
                <span className="relative block aspect-[16/10] bg-navy-50">
                  <Image src={sl.src} alt={sl.alt} fill priority={n === 0} sizes="88vw" className="object-cover" />
                  {sl.tag && <span className="absolute left-3 top-3 rounded-full bg-sun px-2.5 py-1 text-[10px] font-bold tracking-wider text-navy-950 uppercase">{sl.tag}</span>}
                </span>
                <span className="flex flex-1 items-center gap-3 bg-navy-600 px-4 py-3.5 text-white">
                  {logo && (
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white">
                      <Image src={logo} alt="" width={32} height={32} unoptimized={logo.endsWith(".svg")} className="h-7 w-7 object-contain" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block text-[17px] font-bold leading-snug">{sl.title}</span>
                    {sl.sub && <span className="mt-0.5 block truncate text-xs text-white/80">{sl.sub}</span>}
                  </span>
                  {sl.href && <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-navy-700" aria-hidden>→</span>}
                </span>
              </>
            );
            const cls = `flex w-[88%] shrink-0 snap-center flex-col overflow-hidden rounded-2xl border border-line ${many ? "" : "w-full"}`;
            return sl.href ? (
              <Link key={sl.src + n} href={sl.href} className={cls} aria-label={sl.cta ? `${sl.title}: ${sl.cta}` : sl.title}>{body}</Link>
            ) : (
              <div key={sl.src + n} className={cls}>{body}</div>
            );
          })}
        </div>
      </div>

      {/* TABLET AND UP */}
      <div className="relative hidden sm:block" aria-roledescription={many ? "carousel" : undefined}>
        {/* photos */}
        <div className={`relative aspect-[16/7] overflow-hidden rounded-2xl bg-navy-50 lg:aspect-auto ${height} lg:rounded-3xl`}>
          {slides.map((sl, n) => (
            <div key={sl.src + n} className={`absolute inset-0 transition-opacity duration-700 ease-out ${n === i ? "opacity-100" : "opacity-0"}`} aria-hidden={n !== i}>
              <Image src={sl.src} alt={sl.alt} fill priority={n === 0} sizes="(min-width:1024px) 95vw, 100vw" className={`object-cover ${n === i ? "animate-kenburns" : ""}`} />
            </div>
          ))}
          {many && (
            <>
              <button type="button" onClick={() => go(i - 1)} aria-label="Previous slide" className="absolute right-16 bottom-4 hidden h-10 w-10 place-items-center rounded-full bg-white text-navy-700 transition hover:bg-navy-50 sm:grid">
                <Chevron dir="left" />
              </button>
              <button type="button" onClick={() => go(i + 1)} aria-label="Next slide" className="absolute right-4 bottom-4 hidden h-10 w-10 place-items-center rounded-full bg-white text-navy-700 transition hover:bg-navy-50 sm:grid">
                <Chevron dir="right" />
              </button>
            </>
          )}
        </div>

        {/* words: a solid panel over the photo's lower-left corner */}
        <div className="absolute bottom-6 left-6 max-w-[min(34rem,60%)] rounded-2xl bg-navy-600 p-6 text-white lg:bottom-10 lg:left-10 lg:p-8">
          <div key={i} className="animate-slide-up">
            <div className="flex items-center gap-3">
              {logo && (
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white sm:h-14 sm:w-14">
                  <Image src={logo} alt="" width={48} height={48} unoptimized={logo.endsWith(".svg")} className="h-9 w-9 object-contain sm:h-11 sm:w-11" />
                </span>
              )}
              {s.tag && <span className="inline-flex rounded-full bg-sun px-3 py-1 text-[10px] font-bold tracking-wider text-navy-950 uppercase sm:text-xs">{s.tag}</span>}
            </div>
            <Title className={`mt-3 font-extrabold leading-tight ${size === "lg" ? "text-2xl sm:text-3xl lg:text-[2.6rem]" : "text-2xl sm:text-3xl lg:text-4xl"}`}>{s.title}</Title>
            {s.sub && <p className="mt-2 text-sm text-white/85 sm:text-base">{s.sub}</p>}
            {s.cta && s.href && (
              <Link href={s.href} className="mt-4 inline-flex items-center gap-2 rounded-[10px] bg-white px-4 py-2.5 text-sm font-semibold text-navy-700 transition hover:bg-navy-50 sm:mt-5 sm:px-5">
                {s.cta} <span aria-hidden>→</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {many && (
        <div className="mt-3 flex justify-center gap-2">
          {slides.map((sl, n) => (
            <button
              key={sl.src + n}
              type="button"
              onClick={() => go(n)}
              aria-label={`Go to slide ${n + 1}`}
              aria-current={n === i}
              className={`h-2 rounded-full transition-all ${n === i ? "w-6 bg-navy-600" : "w-2 bg-navy-200 hover:bg-navy-300"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
      <path d={dir === "left" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
