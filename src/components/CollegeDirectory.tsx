"use client";

import { useEffect, useMemo, useState } from "react";
import CollegeCard, { type CardCollege } from "./CollegeCard";

export type DirCollege = CardCollege & {
  city_label: string;
  region_label: string;
  annual_tuition_range_inr: { min: number; max: number } | null;
};

const courses = [
  { v: "", l: "All courses" },
  { v: "btech", l: "Engineering & Technology" },
  { v: "mba", l: "BBA, MBA & PGDM (Management)" },
  { v: "law", l: "Law (BA LLB / BBA LLB / LLB)" },
];
const budgets = [
  { v: "", l: "Any budget", min: 0, max: Infinity },
  { v: "u2", l: "Under ₹2 lakh / year", min: 0, max: 200000 },
  { v: "2-4", l: "₹2–4 lakh / year", min: 200000, max: 400000 },
  { v: "4-8", l: "₹4–8 lakh / year", min: 400000, max: 800000 },
  { v: "8+", l: "Above ₹8 lakh / year", min: 800000, max: Infinity },
];

const field =
  "w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm outline-none focus:border-navy-400 focus:ring-4 focus:ring-navy-100";

export default function CollegeDirectory({
  colleges,
  initialCourse = "",
  hideCourse = false,
}: {
  colleges: DirCollege[];
  initialCourse?: string;
  hideCourse?: boolean;
}) {
  const [q, setQ] = useState("");
  const [course, setCourse] = useState(initialCourse);
  const [loc, setLoc] = useState("");
  const [budget, setBudget] = useState("");
  const [route, setRoute] = useState("");

  // Pick up ?q=, ?course=, ?loc= and ?route= from links on the home page
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const initial = p.get("q");
    const c = p.get("course");
    const l = p.get("loc");
    const r = p.get("route");
    /* eslint-disable react-hooks/set-state-in-effect */
    if (initial) setQ(initial);
    if (c && !hideCourse && courses.some((x) => x.v === c)) setCourse(c);
    if (l) setLoc(l);
    if (r) setRoute(r);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [hideCourse]);

  const locations = useMemo(
    () => Array.from(new Set(colleges.map((c) => c.region_label || c.city_label))).sort(),
    [colleges],
  );

  const list = useMemo(() => {
    const b = budgets.find((x) => x.v === budget)!;
    const term = q.trim().toLowerCase();
    return colleges.filter((c) => {
      if (course && c.stream_key !== course) return false;
      if (loc && (c.region_label || c.city_label) !== loc) return false;
      if (route && !c.admission_routes.includes(route)) return false;
      if (budget) {
        const fee = c.annual_tuition_range_inr?.min;
        if (fee == null || fee < b.min || fee >= b.max) return false;
      }
      if (term) {
        const hay = `${c.name} ${c.programme} ${c.campus_location} ${c.city_label} ${c.admission_routes.join(" ")}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [colleges, q, course, loc, budget, route]);

  return (
    <div>
      <div className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="sm:col-span-2 lg:col-span-1">
          <span className="sr-only">Search colleges</span>
          <input className={field} placeholder="Search by college, programme or area…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        {!hideCourse && (
          <label>
            <span className="sr-only">Course</span>
            <select className={field} value={course} onChange={(e) => setCourse(e.target.value)}>
              {courses.map((c) => <option key={c.v} value={c.v}>{c.l}</option>)}
            </select>
          </label>
        )}
        <label>
          <span className="sr-only">Location</span>
          <select className={field} value={loc} onChange={(e) => setLoc(e.target.value)}>
            <option value="">All locations</option>
            {locations.map((l) => <option key={l}>{l}</option>)}
          </select>
        </label>
        <label>
          <span className="sr-only">Annual tuition</span>
          <select className={field} value={budget} onChange={(e) => setBudget(e.target.value)}>
            {budgets.map((b) => <option key={b.v} value={b.v}>{b.l}</option>)}
          </select>
        </label>
      </div>

      <p className="mt-5 text-sm text-muted">
        Showing <strong className="text-navy-900">{list.length}</strong> college profiles
        {route && (
          <button type="button" onClick={() => setRoute("")} className="chip ml-2 hover:border-navy-300" aria-label={`Remove entrance filter ${route}`}>
            Entrance: {route} ✕
          </button>
        )}
      </p>

      {list.length ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((c) => <CollegeCard key={c.slug} c={c} />)}
        </div>
      ) : (
        <div className="card mt-4 p-10 text-center text-muted">
          No colleges match these filters. Try widening your budget or location.
        </div>
      )}
    </div>
  );
}
