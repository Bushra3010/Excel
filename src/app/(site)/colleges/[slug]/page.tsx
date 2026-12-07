import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { marked } from "marked";
import PageHero from "@/components/PageHero";
import ShortlistForm from "@/components/ShortlistForm";
import CollegeCard from "@/components/CollegeCard";
import Faq from "@/components/Faq";
import { WhatsAppIcon } from "@/components/Header";
import { getCollege, getColleges, getSettings } from "@/lib/store";
import { toDir } from "@/lib/dir";
import { whatsappLink } from "@/lib/site";
import { bannerImagesForCollege } from "@/lib/banners";
import { inr, programmesFor } from "@/lib/programmes";


// Every path is prerendered from generateStaticParams; the whole page depends on the URL.
export const instant = false;

export async function generateStaticParams() {
  return (await getColleges()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = await getCollege((await params).slug);
  if (!c) return {};
  return {
    title: c.detail_page.meta_title.replace(/\s*\|\s*Excel Admission$/, ""),
    description: c.detail_page.meta_description,
  };
}

const md = (s: string) => marked.parseInline(s) as string;

export default async function CollegePage({ params }: { params: Promise<{ slug: string }> }) {
  const c = await getCollege((await params).slug);
  if (!c) notFound();
  const d = c.detail_page;
  const site = await getSettings();
  const related = (await getColleges())
    .filter((x) => x.slug !== c.slug && x.stream_key === c.stream_key && x.region === c.region)
    .slice(0, 4);
  const costCols = d.cost_table?.length ? Object.keys(d.cost_table[0]) : [];
  const progs = programmesFor(c);
  const courses = [...new Set(progs.rows.map((p) => p.course))];

  return (
    <>
      <PageHero
        eyebrow={d.eyebrow}
        title={c.name}
        lead={[d.summary]}
        crumbs={[{ label: "Home", href: "/" }, { label: "All colleges", href: "/colleges" }, { label: c.name }]}
        images={bannerImagesForCollege(c)}
        logo={c.logo}
      >
        <div className="mt-5 flex flex-wrap items-center gap-2 sm:gap-3">
          <span className="chip">{d.admission_cycle}</span>
          <span className="chip !border-brand-100 !bg-brand-50 !text-brand-700">Last verified: {d.last_verified}</span>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href="#enquiry" className="btn-accent !py-2.5">Ask about this college</a>
          <a href={whatsappLink(site.whatsappNumber, `Hi, I would like to discuss ${c.name}.`)} target="_blank" rel="noopener noreferrer" className="btn-ghost !py-2.5">
            <WhatsAppIcon /> WhatsApp
          </a>
        </div>
      </PageHero>

      <div className="container-x grid gap-10 py-12 lg:grid-cols-[1fr_26rem]">
        <div className="min-w-0 space-y-12">
          <section id="fees" className="scroll-mt-32">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-2xl font-extrabold text-navy-900">Courses, branches &amp; fees</h2>
              {progs.sample && (
                <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">Sample data, real fees coming soon</span>
              )}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {courses.map((k) => <span key={k} className="chip">{k}</span>)}
            </div>

            {/* phones: one card per branch */}
            <ul className="mt-5 grid gap-3 sm:hidden">
              {progs.rows.map((p) => (
                <li key={p.course + p.branch} className="card p-4">
                  <p className="text-xs font-semibold text-navy-600">{p.course} · {p.duration_years} {p.duration_years === 1 ? "year" : "years"}</p>
                  <p className="mt-0.5 font-bold text-ink">{p.branch}</p>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                    <div className="rounded-lg bg-soft px-3 py-2"><p className="text-[11px] text-muted">Per year</p><p className="font-bold text-navy-900">{inr(p.annual_fee)}</p></div>
                    <div className="rounded-lg bg-soft px-3 py-2"><p className="text-[11px] text-muted">Total</p><p className="font-bold text-navy-900">{inr(p.annual_fee * p.duration_years)}</p></div>
                  </div>
                  <p className="mt-2 text-xs text-muted">Entrance: {p.entrance}</p>
                </li>
              ))}
            </ul>

            {/* tablet and up: table */}
            <div className="mt-5 hidden overflow-x-auto rounded-xl border border-line sm:block">
              <table className="min-w-full text-sm">
                <thead className="bg-navy-600 text-white">
                  <tr>
                    {["Course", "Branch / specialisation", "Duration", "Fee per year", "Total fee", "Entrance"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left font-semibold whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {progs.rows.map((p) => (
                    <tr key={p.course + p.branch} className="border-t border-line even:bg-soft">
                      <td className="px-4 py-3 font-semibold text-navy-900 whitespace-nowrap">{p.course}</td>
                      <td className="px-4 py-3 text-slate-700">{p.branch}</td>
                      <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{p.duration_years} {p.duration_years === 1 ? "year" : "years"}</td>
                      <td className="px-4 py-3 font-semibold text-navy-900 whitespace-nowrap">{inr(p.annual_fee)}</td>
                      <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{inr(p.annual_fee * p.duration_years)}</td>
                      <td className="px-4 py-3 text-slate-700 whitespace-nowrap">{p.entrance}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-muted">
              {progs.sample
                ? "These rows are placeholders, not published fees. Confirm the current fee for your branch with the college before applying or paying."
                : "Confirm the current fee for your branch with the college before applying or paying."}
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-extrabold text-navy-900">{d.quick_facts_heading}</h2>
            <dl data-stagger suppressHydrationWarning className="mt-5 grid gap-3 sm:grid-cols-2">
              {d.quick_facts.map((f) => (
                <div key={f.label} className="card p-4">
                  <dt className="text-xs font-semibold tracking-wide text-muted uppercase">{f.label}</dt>
                  <dd className="mt-1 text-lg font-bold text-navy-900">{f.value}</dd>
                </div>
              ))}
            </dl>
            {d.quick_facts_notes.map((n) => (
              <p key={n} className="prose-ea mt-4 rounded-xl border border-brand-100 bg-brand-50/60 p-4 text-sm" dangerouslySetInnerHTML={{ __html: md(n) }} />
            ))}
          </section>

          <section>
            <h2 className="text-2xl font-extrabold text-navy-900">{d.cost_section_heading}</h2>
            {d.cost_section_text.map((t) => <p key={t} className="mt-3 text-slate-600">{t}</p>)}
            {costCols.length > 0 && (
              <div className="mt-5 overflow-x-auto rounded-xl border border-line">
                <table className="min-w-full text-sm">
                  <thead className="bg-soft">
                    <tr>{costCols.map((k) => <th key={k} className="px-4 py-3 text-left font-semibold text-navy-900">{k}</th>)}</tr>
                  </thead>
                  <tbody>
                    {d.cost_table.map((row, i) => (
                      <tr key={i} className="border-t border-line">
                        {costCols.map((k) => <td key={k} className="px-4 py-3 text-slate-700">{row[k]}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section>
            <h2 className="text-2xl font-extrabold text-navy-900">{d.placements_heading}</h2>
            {d.placements_text.map((t) => <p key={t} className="mt-3 leading-7 text-slate-600">{t}</p>)}
            <p className="prose-ea mt-4 text-xs text-muted" dangerouslySetInnerHTML={{ __html: "Sources: " + md(d.sources_line) }} />
          </section>

          <Faq title={d.faq_heading} items={d.faqs.map((f) => ({ q: f.question, a: f.answer }))} />
        </div>

        <aside id="enquiry" className="scroll-mt-32 lg:sticky lg:top-32 lg:self-start">
          <ShortlistForm compact college={c.name} page={`/colleges/${c.slug}`} />
        </aside>
      </div>

      {related.length > 0 && (
        <section className="container-x pb-4">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="text-2xl font-extrabold text-navy-900">Similar colleges in {c.region_label}</h2>
            <Link href="/colleges" className="text-sm font-semibold text-navy-600 hover:underline">View all →</Link>
          </div>
          <div data-stagger suppressHydrationWarning className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => <CollegeCard key={r.slug} c={toDir(r)} />)}
          </div>
        </section>
      )}
    </>
  );
}
