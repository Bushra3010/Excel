"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteCollegeAction, saveCollegeAction } from "@/lib/actions/admin";
import { STREAM_OPTIONS, type CollegeFormValues } from "@/lib/college-form";
import { slugify, type Faq, type Kv } from "@/lib/content";
import ImagePicker from "./ImagePicker";
import { Field, PageHead, Section, inputCls } from "./ui";

type Props = {
  initial: CollegeFormValues;
  originalSlug?: string;
  images: string[];
  regions: string[];
  routes: string[];
};

export default function CollegeForm({ initial, originalSlug, images, regions, routes }: Props) {
  const router = useRouter();
  const [v, setV] = useState(initial);
  const [slugTouched, setSlugTouched] = useState(!!originalSlug);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const isNew = !originalSlug;

  const set = <K extends keyof CollegeFormValues>(k: K, val: CollegeFormValues[K]) => setV((cur) => ({ ...cur, [k]: val }));
  const text = (k: keyof CollegeFormValues) => ({
    id: k,
    value: v[k] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(k, e.target.value as never),
    className: inputCls,
  });

  function onName(name: string) {
    setV((cur) => ({ ...cur, name, slug: slugTouched ? cur.slug : slugify(`${cur.stream_key}-${name}`) }));
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);
    start(async () => {
      const res = await saveCollegeAction(v, originalSlug);
      if (!res.ok) return setStatus({ ok: false, text: res.error });
      setStatus({ ok: true, text: res.message ?? "Saved." });
      if (res.slug && res.slug !== originalSlug) router.replace(`/admin/colleges/${res.slug}`);
    });
  }

  function remove() {
    if (!originalSlug) return;
    if (!confirm(`Delete “${v.name}”? Its page will disappear from the website. This can't be undone.`)) return;
    start(() => deleteCollegeAction(originalSlug));
  }

  return (
    <form onSubmit={save} className="pb-24">
      <PageHead title={isNew ? "Add a college" : v.name || "Edit college"} sub={isNew ? "Fill in the basics. Anything you leave blank on the profile is written for you." : `/colleges/${originalSlug}`}>
        <Link href="/admin/colleges" className="btn-ghost !py-2">← All colleges</Link>
        {!isNew && <a href={`/colleges/${originalSlug}`} target="_blank" rel="noopener noreferrer" className="btn-ghost !py-2">View page ↗</a>}
      </PageHead>

      <div className="grid gap-6">
        <Section title="Basics">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="College name *" htmlFor="name">
              <input id="name" required className={inputCls} value={v.name} onChange={(e) => onName(e.target.value)} />
            </Field>
            <Field label="Short name" htmlFor="short_name" hint="Optional, e.g. RVCE">
              <input {...text("short_name")} />
            </Field>
            <Field label="Course" htmlFor="stream_key">
              <select
                id="stream_key"
                className={inputCls}
                value={v.stream_key}
                onChange={(e) => {
                  const sk = e.target.value as CollegeFormValues["stream_key"];
                  setV((cur) => ({ ...cur, stream_key: sk, slug: slugTouched ? cur.slug : slugify(`${sk}-${cur.name}`) }));
                }}
              >
                {STREAM_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </Field>
            <Field label="Programme" htmlFor="programme" hint="e.g. B.Tech, BBA LLB, PGDM">
              <input {...text("programme")} />
            </Field>
            <Field label="Campus / location" htmlFor="campus_location" hint="e.g. Ghaziabad, UP">
              <input {...text("campus_location")} />
            </Field>
            <Field label="City" htmlFor="city_label">
              <input {...text("city_label")} />
            </Field>
            <Field label="Region" htmlFor="region_label" hint="Groups colleges for the city pages and filters">
              <input {...text("region_label")} list="regions" />
              <datalist id="regions">{regions.map((r) => <option key={r} value={r} />)}</datalist>
            </Field>
            <Field label="Listing number" htmlFor="listing_number" hint="Lower numbers show first">
              <input {...text("listing_number")} inputMode="numeric" />
            </Field>
          </div>
          <Field label="Logo">
            <ImagePicker value={v.logo} onChange={(u) => set("logo", u)} images={images} />
          </Field>
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" checked={v.featured_on_home} onChange={(e) => set("featured_on_home", e.target.checked)} className="h-4 w-4 accent-brand-500" />
              Feature on the home page
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" checked={v.sponsored} onChange={(e) => set("sponsored", e.target.checked)} className="h-4 w-4 accent-brand-500" />
              Sponsored listing
            </label>
          </div>
        </Section>

        <Section title="Fees and admission">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Fee as shown" htmlFor="fee_display" hint="e.g. ₹1,90,000">
              <input {...text("fee_display")} />
            </Field>
            <Field label="Fee is per" htmlFor="fee_basis">
              <select {...text("fee_basis")}>
                <option value="year">year</option>
                <option value="full programme">full programme</option>
                <option value="semester">semester</option>
              </select>
            </Field>
            <Field label="Management / NRI quota" htmlFor="management_cap_range" hint="Optional">
              <input {...text("management_cap_range")} />
            </Field>
            <Field label="Lowest fee (₹)" htmlFor="fee_min" hint="Numbers only. Used by the budget filter.">
              <input {...text("fee_min")} inputMode="numeric" />
            </Field>
            <Field label="Highest fee (₹)" htmlFor="fee_max" hint="Leave blank if one fee">
              <input {...text("fee_max")} inputMode="numeric" />
            </Field>
            <Field label="Fee note" htmlFor="fee_cycle">
              <input {...text("fee_cycle")} />
            </Field>
          </div>
          <Field label="Admission routes" htmlFor="admission_routes" hint={`Separate with commas. Common: ${routes.slice(0, 10).join(", ")}`}>
            <input {...text("admission_routes")} placeholder="JEE, Direct" />
          </Field>
        </Section>

        <Section title="Profile page" sub="Leave a box blank and it will be written automatically from the details above.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Small heading above the name" htmlFor="eyebrow" hint="e.g. B.Tech · Ghaziabad">
              <input {...text("eyebrow")} />
            </Field>
            <Field label="Admission cycle" htmlFor="admission_cycle">
              <input {...text("admission_cycle")} />
            </Field>
            <Field label="Last verified" htmlFor="last_verified" hint="Blank = this month">
              <input {...text("last_verified")} />
            </Field>
            <Field label="Sources line" htmlFor="sources_line" hint="Shown at the end of the page; links allowed as [text](url)">
              <input {...text("sources_line")} />
            </Field>
          </div>
          <Field label="Summary" htmlFor="summary">
            <textarea {...text("summary")} rows={3} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Quick facts heading" htmlFor="quick_facts_heading"><input {...text("quick_facts_heading")} /></Field>
          </div>
          <PairsEditor
            label="Quick facts"
            hint="Blank = location, city, fee and admission route."
            rows={v.quick_facts.map((f) => [f.label, f.value])}
            labels={["Label", "Value"]}
            onChange={(rows) => set("quick_facts", rows.map(([label, value]) => ({ label, value }) as Kv))}
          />
          <Field label="Notes under quick facts" htmlFor="quick_facts_notes" hint="Leave a blank line between paragraphs. Links: [text](https://…)">
            <textarea {...text("quick_facts_notes")} rows={3} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Cost section heading" htmlFor="cost_section_heading"><input {...text("cost_section_heading")} /></Field>
          </div>
          <Field label="Cost section text" htmlFor="cost_section_text">
            <textarea {...text("cost_section_text")} rows={3} />
          </Field>
          <Field label="Cost table" htmlFor="cost_table" hint="First line is the column names. Separate columns with |. Blank = a one-row table from the fee.">
            <textarea {...text("cost_table")} rows={3} className={`${inputCls} font-mono text-xs`} placeholder={"Programme | Published tuition | Other published charges\nB.Tech | ₹1,90,000 / year | Hostel billed separately"} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Placements heading" htmlFor="placements_heading"><input {...text("placements_heading")} /></Field>
          </div>
          <Field label="Placements text" htmlFor="placements_text">
            <textarea {...text("placements_text")} rows={3} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="FAQ heading" htmlFor="faq_heading"><input {...text("faq_heading")} /></Field>
          </div>
          <PairsEditor
            label="Frequently asked questions"
            rows={v.faqs.map((f) => [f.question, f.answer])}
            labels={["Question", "Answer"]}
            long
            onChange={(rows) => set("faqs", rows.map(([question, answer]) => ({ question, answer }) as Faq))}
          />
        </Section>

        <Section title="Search engines">
          <Field label="Page title" htmlFor="meta_title" hint="“| Excel Admission” is added automatically">
            <input {...text("meta_title")} />
          </Field>
          <Field label="Description" htmlFor="meta_description" hint="About 150 characters">
            <textarea {...text("meta_description")} rows={2} />
          </Field>
          <Field label="Page address" htmlFor="slug" hint="Lowercase letters, numbers and dashes. Changing it changes the link.">
            <div className="flex items-center rounded-lg border border-line bg-slate-50 pl-3 text-sm text-muted focus-within:ring-4 focus-within:ring-navy-100">
              /colleges/
              <input
                id="slug"
                className="w-full rounded-r-lg border-0 bg-white px-2 py-2 text-ink outline-none"
                value={v.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", e.target.value);
                }}
              />
            </div>
          </Field>
        </Section>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur lg:left-60">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 sm:px-8">
          <button type="submit" disabled={pending} className="btn-accent !py-2 disabled:opacity-60">
            {pending ? "Saving…" : isNew ? "Add college" : "Save changes"}
          </button>
          {status && (
            <p role="status" className={`text-sm font-medium ${status.ok ? "text-green-700" : "text-red-600"}`}>{status.text}</p>
          )}
          {!isNew && (
            <button type="button" onClick={remove} disabled={pending} className="ml-auto text-sm font-semibold text-red-600 hover:underline">
              Delete college
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

function PairsEditor({
  label,
  hint,
  rows,
  labels,
  long,
  onChange,
}: {
  label: string;
  hint?: string;
  rows: [string, string][];
  labels: [string, string];
  long?: boolean;
  onChange: (rows: [string, string][]) => void;
}) {
  const update = (i: number, j: 0 | 1, val: string) => onChange(rows.map((r, k) => (k === i ? ((j === 0 ? [val, r[1]] : [r[0], val]) as [string, string]) : r)));
  const move = (i: number, d: -1 | 1) => {
    const next = [...rows];
    const t = i + d;
    if (t < 0 || t >= next.length) return;
    [next[i], next[t]] = [next[t], next[i]];
    onChange(next);
  };
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-semibold text-navy-900">{label}</legend>
      {hint && <p className="mb-2 text-xs text-muted">{hint}</p>}
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={i} className={`grid gap-2 rounded-xl border border-line bg-slate-50 p-2 ${long ? "" : "sm:grid-cols-[1fr_1.4fr_auto]"}`}>
            <input className={inputCls} placeholder={labels[0]} aria-label={labels[0]} value={r[0]} onChange={(e) => update(i, 0, e.target.value)} />
            {long ? (
              <textarea className={inputCls} rows={2} placeholder={labels[1]} aria-label={labels[1]} value={r[1]} onChange={(e) => update(i, 1, e.target.value)} />
            ) : (
              <input className={inputCls} placeholder={labels[1]} aria-label={labels[1]} value={r[1]} onChange={(e) => update(i, 1, e.target.value)} />
            )}
            <div className="flex items-center gap-1 text-sm">
              <button type="button" onClick={() => move(i, -1)} className="rounded px-2 py-1 text-muted hover:bg-white" aria-label="Move up">↑</button>
              <button type="button" onClick={() => move(i, 1)} className="rounded px-2 py-1 text-muted hover:bg-white" aria-label="Move down">↓</button>
              <button type="button" onClick={() => onChange(rows.filter((_, k) => k !== i))} className="rounded px-2 py-1 text-red-600 hover:bg-white">Remove</button>
            </div>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => onChange([...rows, ["", ""]])} className="mt-2 text-sm font-semibold text-navy-600 hover:underline">
        + Add {labels[0].toLowerCase()}
      </button>
    </fieldset>
  );
}
