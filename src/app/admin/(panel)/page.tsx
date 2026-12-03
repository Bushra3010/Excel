import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { listEnquiries, listUploads, readCollegesRaw, readPagesRaw } from "@/lib/store";
import { PageHead } from "@/components/admin/ui";

export const metadata = { title: "Dashboard" };
export const instant = false;

export default async function Dashboard() {
  await requireAdmin();
  const [colleges, pages, enquiries, uploads] = await Promise.all([readCollegesRaw(), readPagesRaw(), listEnquiries(), listUploads()]);
  const fresh = enquiries.filter((e) => e.status === "new");
  const stats = [
    { label: "Colleges", value: colleges.length, href: "/admin/colleges", sub: `${colleges.filter((c) => c.featured_on_home).length} featured on home` },
    { label: "Pages", value: pages.length, href: "/admin/pages", sub: "Guides, city and course pages" },
    { label: "New enquiries", value: fresh.length, href: "/admin/enquiries", sub: `${enquiries.length} in total` },
    { label: "Uploaded images", value: uploads.length, href: "/admin/media", sub: "Logos, photos and banners" },
  ];

  return (
    <>
      <PageHead title="Dashboard" sub="Everything you change here goes live on the website straight away.">
        <Link href="/admin/colleges/new" className="btn-accent !py-2">+ Add college</Link>
        <Link href="/admin/pages/new" className="btn-ghost !py-2">+ New page</Link>
      </PageHead>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-2xl border border-line bg-white p-5 transition hover:border-navy-200 hover:shadow-md">
            <p className="text-sm font-semibold text-muted">{s.label}</p>
            <p className="mt-1 text-3xl font-extrabold text-navy-900">{s.value}</p>
            <p className="mt-1 text-xs text-muted">{s.sub}</p>
          </Link>
        ))}
      </div>

      <section className="mt-8 rounded-2xl border border-line bg-white">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-bold text-navy-900">Latest enquiries</h2>
          <Link href="/admin/enquiries" className="text-sm font-semibold text-navy-600 hover:underline">See all →</Link>
        </div>
        {enquiries.length === 0 ? (
          <p className="px-5 py-8 text-sm text-muted">No enquiries yet. They appear here when a student submits the shortlist form.</p>
        ) : (
          <ul className="divide-y divide-line">
            {enquiries.slice(0, 6).map((e) => (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-sm">
                <span>
                  <span className="font-semibold text-navy-900">{e.name}</span>
                  <span className="text-muted"> · {e.course} · {e.budget}</span>
                </span>
                <span className="flex items-center gap-3 text-xs text-muted">
                  {e.status === "new" && <span className="rounded-full bg-brand-100 px-2 py-0.5 font-semibold text-brand-700">New</span>}
                  {new Date(e.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          { t: "Add a college", d: "Name, city, fees and admission routes. The profile page is written for you, and you can fine-tune every section.", h: "/admin/colleges/new" },
          { t: "Write a page", d: "Guides and landing pages in simple formatting. Drop in the enquiry form or college cards with one click.", h: "/admin/pages/new" },
          { t: "Update contact details", d: "WhatsApp number, phone, email, hours, the hero words and the announcement ticker.", h: "/admin/settings" },
        ].map((x) => (
          <Link key={x.t} href={x.h} className="rounded-2xl border border-dashed border-navy-200 bg-navy-50/50 p-5 transition hover:bg-navy-50">
            <p className="font-bold text-navy-900">{x.t} →</p>
            <p className="mt-1 text-sm text-muted">{x.d}</p>
          </Link>
        ))}
      </section>
    </>
  );
}
