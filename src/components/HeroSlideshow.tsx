"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const slides = [
  { src: "/images/campus-split-hd.webp", alt: "Aerial view of an Indian university campus courtyard at golden hour", tag: "Campus life", title: "81+ verified programmes", href: "/colleges" },
  { src: "/images/city-bengaluru-hd.webp", alt: "Bengaluru campus scene", tag: "Bengaluru", title: "Tech corridors, KCET & COMEDK routes", href: "/colleges-in-bangalore" },
  { src: "/images/campus-study-hd.webp", alt: "Students in a lecture hall", tag: "Course · Cost · Entry · City", title: "A good shortlist checks all four", href: "/admissions" },
  { src: "/images/city-delhi-ncr-hd.webp", alt: "Delhi NCR campus scene", tag: "Delhi NCR", title: "Delhi, Noida, Greater Noida & Gurugram", href: "/colleges-in-delhi-ncr" },
  { src: "/images/city-uttarakhand-hd.webp", alt: "Uttarakhand campus scene", tag: "Uttarakhand", title: "Residential campuses around Dehradun", href: "/colleges-in-uttarakhand" },
];

const DURATION = 5000;

export default function HeroSlideshow() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((n) => (n + 1) % slides.length), DURATION);
    return () => clearTimeout(t);
  }, [i, paused]);

  const s = slides[i];

  return (
    <div
      className="relative h-full w-full"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {slides.map((sl, n) => (
        <div
          key={sl.src}
          className={`absolute inset-0 transition-opacity duration-1000 ease-out ${n === i ? "opacity-100" : "opacity-0"}`}
          aria-hidden={n !== i}
        >
          <Image
            src={sl.src}
            alt={sl.alt}
            fill
            priority={n === 0}
            sizes="(min-width:1024px) 50vw, 90vw"
            className={`object-cover ${n === i ? "animate-kenburns" : ""}`}
          />
        </div>
      ))}

      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-navy-950/10 to-transparent" />

      {/* caption */}
      <Link href={s.href} key={s.src} className="group absolute inset-x-5 bottom-14 animate-slide-up text-white sm:inset-x-8">
        <span className="inline-flex rounded-full bg-brand-500 px-3 py-1 text-[11px] font-bold tracking-wider uppercase">{s.tag}</span>
        <p className="mt-2 max-w-md text-xl font-extrabold leading-snug sm:text-2xl">
          {s.title} <span className="inline-block transition group-hover:translate-x-1">→</span>
        </p>
      </Link>

      {/* progress dots */}
      <div className="absolute inset-x-5 bottom-5 flex gap-2 sm:inset-x-8">
        {slides.map((sl, n) => (
          <button
            key={sl.src}
            type="button"
            onClick={() => setI(n)}
            aria-label={`Show slide ${n + 1}: ${sl.tag}`}
            aria-current={n === i}
            className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/30"
          >
            {n === i && (
              <span
                key={`${i}-${paused}`}
                className="absolute inset-y-0 left-0 rounded-full bg-white"
                style={{ animation: paused ? "none" : `progress ${DURATION}ms linear forwards`, width: paused ? "100%" : undefined }}
              />
            )}
            {n < i && <span className="absolute inset-0 rounded-full bg-white/70" />}
          </button>
        ))}
      </div>
    </div>
  );
}
