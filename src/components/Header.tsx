"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { primaryNav, secondaryNav, whatsappLink } from "@/lib/site";
import { useSettings } from "./SiteProvider";

export default function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const site = useSettings();
  const whatsappHref = whatsappLink(site.whatsappNumber, site.whatsappMessage);
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/90 backdrop-blur">
      <div className="container-x flex h-16 items-center gap-6">
        <Link href="/" className="flex shrink-0 items-center" aria-label={`${site.name} home`}>
          <Image
            src="/brand/excel-admission-logo-wide.png"
            alt={site.name}
            width={456}
            height={236}
            priority
            className="h-12 w-auto"
          />
        </Link>

        <nav className="ml-4 hidden items-center gap-1 xl:flex" aria-label="Primary">
          {primaryNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                isActive(item.href)
                  ? "text-navy-700"
                  : "text-slate-600 hover:text-navy-700"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-3 md:flex">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost whitespace-nowrap !py-2"
          >
            <WhatsAppIcon /> WhatsApp
          </a>
          <Link href="/#start" className="btn-accent whitespace-nowrap !py-2">
            Build my shortlist
          </Link>
        </div>

        <button
          type="button"
          className="ml-auto rounded-lg p-2 text-navy-800 md:ml-0 xl:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {/* Secondary row, like the reference layout */}
      <div className="hidden border-t border-line xl:block">
        <nav className="container-x flex h-11 items-center justify-center gap-1" aria-label="Secondary">
          {secondaryNav.map((item, i) => (
            <span key={item.href} className="flex items-center">
              {i > 0 && <span className="mx-2 h-4 w-px bg-line" aria-hidden />}
              <Link
                href={item.href}
                className={`whitespace-nowrap rounded-md px-2 py-1 text-sm transition ${
                  isActive(item.href)
                    ? "font-semibold text-brand-600"
                    : "text-slate-600 hover:text-navy-700"
                }`}
              >
                {item.label}
              </Link>
            </span>
          ))}
        </nav>
      </div>

      {open && (
        <div className="border-t border-line bg-white xl:hidden">
          <nav className="container-x flex flex-col py-3" aria-label="Mobile">
            {[...primaryNav, ...secondaryNav].map((item) => (
              <Link
                key={item.href + item.label}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-navy-50"
              >
                {item.label}
              </Link>
            ))}
            <Link href="/#start" onClick={() => setOpen(false)} className="btn-accent mt-3">
              Build my shortlist
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

export function WhatsAppIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35zM12.04 21.5h-.01a9.45 9.45 0 01-4.82-1.32l-.35-.21-3.58.94.96-3.49-.23-.36a9.43 9.43 0 01-1.45-5.03c0-5.22 4.25-9.47 9.48-9.47 2.53 0 4.91.99 6.7 2.78a9.4 9.4 0 012.77 6.7c0 5.22-4.25 9.46-9.47 9.46zm8.06-17.53A11.33 11.33 0 0012.04.63C5.76.63.65 5.74.65 12.02c0 2 .52 3.96 1.52 5.69L.55 23.6l6.03-1.58a11.36 11.36 0 005.45 1.39h.01c6.28 0 11.39-5.11 11.39-11.39 0-3.04-1.19-5.9-3.33-8.05z" />
    </svg>
  );
}
