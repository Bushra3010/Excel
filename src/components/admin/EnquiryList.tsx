"use client";

import { useState, useTransition } from "react";
import { deleteEnquiryAction, updateEnquiryAction } from "@/lib/actions/admin";
import type { Enquiry } from "@/lib/store";
import { inputCls } from "./ui";

const STATUS: Record<Enquiry["status"], string> = {
  new: "bg-brand-100 text-brand-700",
  contacted: "bg-navy-100 text-navy-700",
  closed: "bg-slate-200 text-slate-600",
};

export default function EnquiryList({ enquiries }: { enquiries: Enquiry[] }) {
  const [filter, setFilter] = useState<"" | Enquiry["status"]>("");
  const [q, setQ] = useState("");
  const [pending, start] = useTransition();
  const shown = enquiries.filter(
    (e) => (!filter || e.status === filter) && (!q || `${e.name} ${e.phone} ${e.city} ${e.course} ${e.college}`.toLowerCase().includes(q.toLowerCase())),
  );
  const counts = { new: 0, contacted: 0, closed: 0 };
  enquiries.forEach((e) => counts[e.status]++);

  return (
    <div className={`rounded-2xl border border-line bg-white ${pending ? "opacity-70" : ""}`}>
      <div className="flex flex-wrap items-center gap-2 border-b border-line p-4">
        {(["", "new", "contacted", "closed"] as const).map((s) => (
          <button
            key={s || "all"}
            type="button"
            onClick={() => setFilter(s)}
            className={`rounded-full px-3 py-1 text-sm font-semibold capitalize ${filter === s ? "bg-navy-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
          >
            {s || "All"} {s ? `(${counts[s]})` : `(${enquiries.length})`}
          </button>
        ))}
        <input className={`${inputCls} ml-auto max-w-xs`} placeholder="Search name, phone, city…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search enquiries" />
      </div>

      {!shown.length && <p className="p-10 text-center text-sm text-muted">No enquiries here yet.</p>}
      <ul className="divide-y divide-line">
        {shown.map((e) => (
          <li key={e.id} className="grid gap-3 p-4 md:grid-cols-[1.2fr_1.5fr_1fr]">
            <div>
              <p className="font-bold text-navy-900">{e.name}</p>
              <p className="mt-0.5 text-sm">
                <a href={`tel:+91${e.phone}`} className="font-semibold text-navy-600 hover:underline">+91 {e.phone}</a>
                <a href={`https://wa.me/91${e.phone}`} target="_blank" rel="noopener noreferrer" className="ml-3 text-xs font-semibold text-green-700 hover:underline">WhatsApp ↗</a>
              </p>
              <p className="mt-1 text-xs text-muted">
                {new Date(e.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}
                {e.page && <> · from <span className="font-mono">{e.page}</span></>}
              </p>
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm">
              <dt className="text-muted">Course</dt><dd>{e.course}</dd>
              <dt className="text-muted">Budget</dt><dd>{e.budget}</dd>
              <dt className="text-muted">Location</dt><dd>{e.locations.length ? e.locations.join(", ") : "Open"}</dd>
              {e.college && (<><dt className="text-muted">College</dt><dd>{e.college}</dd></>)}
              {(e.city || e.stage) && (<><dt className="text-muted">Student</dt><dd>{[e.city, e.stage].filter(Boolean).join(" · ")}</dd></>)}
            </dl>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${STATUS[e.status]}`}>{e.status}</span>
                <select
                  aria-label="Change status"
                  className={`${inputCls} !py-1`}
                  value={e.status}
                  onChange={(ev) => start(() => updateEnquiryAction(e.id, { status: ev.target.value as Enquiry["status"] }))}
                >
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
              <textarea
                aria-label="Notes"
                placeholder="Notes (saved when you click away)"
                defaultValue={e.notes}
                rows={2}
                className={`${inputCls} text-xs`}
                onBlur={(ev) => ev.target.value !== (e.notes ?? "") && start(() => updateEnquiryAction(e.id, { notes: ev.target.value }))}
              />
              <button
                type="button"
                className="text-xs font-semibold text-red-600 hover:underline"
                onClick={() => confirm(`Delete the enquiry from ${e.name}? This can't be undone.`) && start(() => deleteEnquiryAction(e.id))}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
