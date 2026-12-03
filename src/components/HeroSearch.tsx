"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function HeroSearch() {
  const [q, setQ] = useState("");
  const router = useRouter();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        router.push(q.trim() ? `/colleges?q=${encodeURIComponent(q.trim())}` : "/colleges");
      }}
      className="mt-7 flex max-w-2xl items-center gap-2 rounded-2xl border border-line bg-white p-2 shadow-lg shadow-navy-900/5"
      role="search"
    >
      <svg viewBox="0 0 24 24" className="ml-2 h-5 w-5 shrink-0 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>
      <label htmlFor="hero-q" className="sr-only">Search colleges</label>
      <input
        id="hero-q"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search a college, city or exam — e.g. RVCE, Pune, CLAT"
        className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-slate-400"
      />
      <button type="submit" className="btn-primary !py-2.5">Search</button>
    </form>
  );
}
