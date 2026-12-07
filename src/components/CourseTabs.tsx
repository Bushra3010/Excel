"use client";

import Link from "next/link";
import { useState } from "react";

export type CourseCard = { title: string; badge: string; icon: string; count: number; href: string };
export type CourseTab = { key: string; label: string; sub: string; cards: CourseCard[] };

/** Tabbed grid of course cards; each card ends in a "Compare N colleges" strip. */
export default function CourseTabs({ tabs }: { tabs: CourseTab[] }) {
  const [active, setActive] = useState(tabs[0]?.key);
  const tab = tabs.find((t) => t.key === active) ?? tabs[0];
  if (!tab) return null;

  return (
    <div className="grid gap-5 lg:grid-cols-[16rem_1fr] lg:gap-8">
      {/* tab list: a scrolling row on phones, a column on desktop */}
      <div role="tablist" aria-label="Courses" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:self-start lg:overflow-visible lg:rounded-2xl lg:border lg:border-line lg:bg-white lg:p-3 lg:shadow-sm">
        {tabs.map((t) => {
          const on = t.key === tab.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setActive(t.key)}
              className={`shrink-0 rounded-xl border px-4 py-2 text-left text-sm font-semibold transition lg:px-4 lg:py-3.5 ${
                on ? "border-navy-600 bg-navy-600 text-white shadow-md shadow-navy-600/20" : "border-line bg-white text-slate-700 hover:border-navy-200 lg:border-transparent"
              }`}
            >
              <span className="block lg:text-base">{t.label}</span>
              <span className={`hidden text-xs font-medium lg:mt-1 lg:inline-flex lg:rounded-full lg:px-2 lg:py-0.5 ${on ? "bg-white/15 text-white" : "bg-navy-50 text-navy-700"}`}>{t.sub}</span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel" aria-label={tab.label} className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
        {tab.cards.map((c) => (
          <Link
            key={c.title}
            href={c.href}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white text-center shadow-sm transition hover:-translate-y-0.5 hover:border-navy-200 hover:shadow-lg hover:shadow-navy-900/5"
          >
            <span className="mx-auto mt-3 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 sm:text-[11px]">{c.badge}</span>
            <span className="mx-auto mt-3 grid h-11 w-11 place-items-center rounded-xl bg-navy-50 text-xl" aria-hidden>{c.icon}</span>
            <span className="mt-2 flex-1 px-3 pb-4 text-sm font-semibold leading-snug text-ink sm:text-[15px]">{c.title}</span>
            <span className="bg-navy-600 px-2 py-2 text-[11px] font-semibold text-white transition group-hover:bg-navy-700 sm:text-xs">
              Compare {c.count} {c.count === 1 ? "college" : "colleges"} →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
