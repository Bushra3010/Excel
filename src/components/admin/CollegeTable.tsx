"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { inputCls } from "./ui";

type Row = {
  slug: string;
  name: string;
  stream: string;
  stream_key: string;
  city: string;
  region: string;
  fee: string;
  logo: string | null;
  listing: number;
  featured: boolean;
};

export default function CollegeTable({ rows }: { rows: Row[] }) {
  const [q, setQ] = useState("");
  const [stream, setStream] = useState("");
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (!stream || r.stream_key === stream) &&
        (!t || `${r.name} ${r.city} ${r.region}`.toLowerCase().includes(t)),
    );
  }, [rows, q, stream]);

  return (
    <div className="rounded-2xl border border-line bg-white">
      <div className="flex flex-wrap gap-3 border-b border-line p-4">
        <input className={`${inputCls} max-w-xs`} placeholder="Search name or city…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search colleges" />
        <select className={`${inputCls} max-w-[14rem]`} value={stream} onChange={(e) => setStream(e.target.value)} aria-label="Filter by course">
          <option value="">All courses</option>
          <option value="btech">B.Tech</option>
          <option value="mba">BBA / MBA / PGDM</option>
          <option value="law">Law</option>
        </select>
        <span className="ml-auto self-center text-sm text-muted">{shown.length} shown</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs tracking-wide text-muted uppercase">
            <tr>
              <th className="px-4 py-3 font-semibold">#</th>
              <th className="px-4 py-3 font-semibold">College</th>
              <th className="px-4 py-3 font-semibold">Course</th>
              <th className="px-4 py-3 font-semibold">Location</th>
              <th className="px-4 py-3 font-semibold">Fee</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {shown.map((r) => (
              <tr key={r.slug} className="hover:bg-slate-50">
                <td className="px-4 py-3 text-muted">{r.listing}</td>
                <td className="px-4 py-3">
                  <Link href={`/admin/colleges/${r.slug}`} className="flex items-center gap-3 font-semibold text-navy-900 hover:text-navy-600">
                    <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-white text-xs font-bold text-navy-700">
                      {r.logo ? (
                        <Image src={r.logo} alt="" width={32} height={32} unoptimized className="h-7 w-7 object-contain" />
                      ) : (
                        r.name.split(/\s+/).slice(0, 2).map((w) => w[0]).join("")
                      )}
                    </span>
                    <span>
                      {r.name}
                      {r.featured && <span className="ml-2 rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-semibold text-brand-700">Featured</span>}
                    </span>
                  </Link>
                </td>
                <td className="px-4 py-3 text-slate-600">{r.stream}</td>
                <td className="px-4 py-3 text-slate-600">{r.city}{r.region && r.region !== r.city ? `, ${r.region}` : ""}</td>
                <td className="px-4 py-3 whitespace-nowrap text-slate-600">{r.fee}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <Link href={`/admin/colleges/${r.slug}`} className="font-semibold text-navy-600 hover:underline">Edit</Link>
                  <a href={`/colleges/${r.slug}`} target="_blank" rel="noopener noreferrer" className="ml-4 text-muted hover:text-navy-600">View ↗</a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!shown.length && <p className="p-8 text-center text-sm text-muted">No colleges match.</p>}
      </div>
    </div>
  );
}
